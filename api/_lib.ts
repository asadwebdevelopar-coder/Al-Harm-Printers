import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => ApiResponse;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const MAX_UPLOAD_BYTES = 1.5 * 1024 * 1024; // 1.5 MB for serverless/KV
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 15;
const KV_CONTENT_KEY = 'alharm_site_content';

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

const VALID_PAGES = new Set([
  'home',
  'services',
  'products',
  'custom-printing',
  'portfolio',
  'blog',
  'about',
  'reviews',
  'contact',
]);

const VALID_PORTFOLIO_CATEGORIES = new Set([
  'Flex Printing',
  'Business Cards',
  'Wedding Cards',
  'Others',
]);

const VALID_THEMES = new Set(['light', 'tinted', 'dark']);

export function sendJson(
  res: ApiResponse,
  statusCode: number,
  data: unknown
): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = statusCode;
  res.end(JSON.stringify(data));
}

export function cleanTextInput(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u200B-\u200D\uFEFF\r\n]/g, '').trim();
}

export function normalizeEmail(value: unknown): string {
  return cleanTextInput(value).toLowerCase();
}

export function cleanPassword(value: unknown): string {
  return cleanTextInput(value);
}

function stripWrappingQuotes(value: string): string {
  return value
    .replace(/[\u200B-\u200D\uFEFF\r\n]/g, '')
    .trim()
    .replace(/^(?:'(.*)'|"(.*)"|“(.*)”)$/, '$1$2$3')
    .trim();
}

function normalizeEnvKey(key: string): string {
  return key.trim().toLowerCase().replace(/[\s_-]+/g, '');
}

function readEnvValue(names: string[]): string {
  const normalizedSet = new Set(names.map(normalizeEnvKey));
  for (const name of names) {
    const direct = process.env[name];
    if (typeof direct === 'string') {
      const cleaned = stripWrappingQuotes(direct);
      if (cleaned) return cleaned;
    }
  }
  for (const [key, val] of Object.entries(process.env)) {
    if (normalizedSet.has(normalizeEnvKey(key)) && typeof val === 'string') {
      const cleaned = stripWrappingQuotes(val);
      if (cleaned) return cleaned;
    }
  }
  return '';
}

export function getEnvDiagnostics(): {
  hasEmail: boolean;
  hasPassword: boolean;
} {
  return {
    hasEmail: Boolean(
      normalizeEmail(readEnvValue(['ADMIN_EMAIL', 'ADMINEMAIL', 'ADMIN_MAIL']))
    ),
    hasPassword: Boolean(
      readEnvValue(['ADMIN_PASSWORD', 'ADMINPASSWORD', 'ADMIN_PASS'])
    ),
  };
}

export function getEnvAuth(): { email: string; password: string } | null {
  const email = normalizeEmail(
    readEnvValue(['ADMIN_EMAIL', 'ADMINEMAIL', 'ADMIN_MAIL'])
  );
  const password = readEnvValue([
    'ADMIN_PASSWORD',
    'ADMINPASSWORD',
    'ADMIN_PASS',
  ]);
  if (email && password) {
    return { email, password };
  }
  return null;
}

export function getKvConfig(): { url: string; token: string } | null {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ''
  ).trim();
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

export function getStorageMode(): 'kv' | 'ephemeral' {
  return getKvConfig() ? 'kv' : 'ephemeral';
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getSigningSecret(): string | null {
  const envAuth = getEnvAuth();
  if (!envAuth) return null;
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16) {
    return process.env.SESSION_SECRET.trim();
  }
  return crypto
    .createHash('sha256')
    .update(`alharm-session:${envAuth.email}:${envAuth.password}`)
    .digest('hex');
}

export function signSessionToken(email: string): string {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error('Admin environment variables are not configured.');
  }
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + SESSION_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { email: string } | null {
  const secret = getSigningSecret();
  if (!secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  if (!timingSafeStringEqual(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { email?: unknown; exp?: unknown };
    if (
      typeof parsed.email !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(req: ApiRequest): boolean {
  const key = getClientIp(req);
  const now = Date.now();
  const current = rateBuckets.get(key);
  if (!current || now > current.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return false;
  }
  current.count += 1;
  return true;
}

export function extractBearerToken(req: ApiRequest): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string' || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function requireAdminSession(
  req: ApiRequest,
  res: ApiResponse
): { email: string } | null {
  const token = extractBearerToken(req);
  if (!token) {
    sendJson(res, 401, { error: 'Authentication required.' });
    return null;
  }
  const session = verifySessionToken(token);
  if (!session) {
    sendJson(res, 401, { error: 'Session expired. Please sign in again.' });
    return null;
  }
  return session;
}

export async function readJsonBody(
  req: ApiRequest,
  maxBytes = 4 * 1024 * 1024
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      const parsed = JSON.parse(req.body.toString('utf8'));
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }

  return await new Promise<Record<string, unknown>>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim();
        if (!text) {
          resolve({});
          return;
        }
        const parsed = JSON.parse(text);
        resolve(
          parsed && typeof parsed === 'object'
            ? (parsed as Record<string, unknown>)
            : {}
        );
      } catch {
        resolve({});
      }
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

function sanitizeText(value: unknown, maxLen = 5000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeUrl(value: unknown, allowTelMail = false): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  if (/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 2_400_000 ? trimmed : '';
  }

  const bounded = trimmed.slice(0, 2000);
  if (bounded.startsWith('/') && !bounded.startsWith('//')) {
    return bounded;
  }
  try {
    const parsed = new URL(bounded);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'http:' || protocol === 'https:') {
      return parsed.href;
    }
    if (allowTelMail && (protocol === 'tel:' || protocol === 'mailto:')) {
      return bounded;
    }
    return '';
  } catch {
    if (allowTelMail && /^(tel:|mailto:)/i.test(bounded)) {
      return bounded;
    }
    return '';
  }
}

export function sanitizeContent(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return null;
  }
  const obj = input as Record<string, unknown>;
  const brandIn = (obj.brand && typeof obj.brand === 'object'
    ? obj.brand
    : {}) as Record<string, unknown>;
  const heroIn = (obj.hero && typeof obj.hero === 'object'
    ? obj.hero
    : {}) as Record<string, unknown>;

  const sanitizeStringList = (arr: unknown, maxItems = 40): string[] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .map((item) => sanitizeText(item, 4000))
      .filter((item) => item.length > 0)
      .slice(0, maxItems);
  };

  const servicesIn = Array.isArray(obj.services) ? obj.services : [];
  const services = servicesIn
    .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
    .slice(0, 60)
    .map((s) => {
      const subsIn = Array.isArray(s.subProducts) ? s.subProducts : [];
      const subProducts = subsIn
        .filter((sp): sp is Record<string, unknown> => Boolean(sp && typeof sp === 'object'))
        .slice(0, 120)
        .map((sp) => {
          const rawPrice = Number(sp.price);
          const price =
            Number.isFinite(rawPrice) && rawPrice > 0
              ? Math.round(rawPrice)
              : undefined;
          const unitLabel = sanitizeText(sp.unitLabel, 80);
          return {
            id: sanitizeText(sp.id, 120) || crypto.randomUUID(),
            name: sanitizeText(sp.name, 200),
            description: sanitizeText(sp.description, 1000),
            spec: sanitizeText(sp.spec, 300),
            turnaround: sanitizeText(sp.turnaround, 120),
            image: sanitizeUrl(sp.image),
            imageFit: sp.imageFit === 'contain' ? 'contain' : 'cover',
            ...(price !== undefined ? { price } : {}),
            ...(unitLabel ? { unitLabel } : {}),
          };
        });

      return {
        id: sanitizeText(s.id, 120) || crypto.randomUUID(),
        title: sanitizeText(s.title, 200),
        description: sanitizeText(s.description, 1000),
        image: sanitizeUrl(s.image),
        details: sanitizeStringList(s.details, 20),
        turnaround: sanitizeText(s.turnaround, 120),
        showOnHome: Boolean(s.showOnHome),
        subProducts,
      };
    });

  const productsIn = Array.isArray(obj.products) ? obj.products : [];
  const products = productsIn
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
    .slice(0, 200)
    .map((p) => {
      const rawPrice = Number(p.price);
      const price =
        Number.isFinite(rawPrice) && rawPrice >= 0
          ? Math.round(rawPrice)
          : undefined;
      const unitLabel = sanitizeText(p.unitLabel, 80);
      const category = sanitizeText(p.category, 80);
      const variants = Array.isArray(p.variants)
        ? p.variants
            .map((v) => sanitizeText(v, 80))
            .filter((v) => v.length > 0)
            .slice(0, 12)
        : undefined;
      return {
        id: sanitizeText(p.id, 120) || crypto.randomUUID(),
        title: sanitizeText(p.title, 200),
        subtitle: sanitizeText(p.subtitle, 200),
        image: sanitizeUrl(p.image),
        specs: sanitizeText(p.specs, 500),
        ...(price !== undefined ? { price } : {}),
        ...(unitLabel ? { unitLabel } : {}),
        ...(category ? { category } : {}),
        ...(typeof p.inStock === 'boolean' ? { inStock: p.inStock } : {}),
        ...(variants && variants.length > 0 ? { variants } : {}),
      };
    });

  const portfolioIn = Array.isArray(obj.portfolio) ? obj.portfolio : [];
  const portfolio = portfolioIn
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .slice(0, 300)
    .map((item) => {
      const cat = sanitizeText(item.category, 80);
      return {
        id: sanitizeText(item.id, 120) || crypto.randomUUID(),
        title: sanitizeText(item.title, 200),
        category: VALID_PORTFOLIO_CATEGORIES.has(cat) ? cat : 'Others',
        image: sanitizeUrl(item.image),
        client: sanitizeText(item.client, 200),
      };
    });

  const blogIn = Array.isArray(obj.blogPosts) ? obj.blogPosts : [];
  const blogPosts = blogIn
    .filter((post): post is Record<string, unknown> => Boolean(post && typeof post === 'object'))
    .slice(0, 200)
    .map((post) => ({
      id: sanitizeText(post.id, 140) || crypto.randomUUID(),
      title: sanitizeText(post.title, 300),
      excerpt: sanitizeText(post.excerpt, 800),
      category: sanitizeText(post.category, 100) || 'Printing Press',
      date: sanitizeText(post.date, 80),
      readTime: sanitizeText(post.readTime, 60),
      author: sanitizeText(post.author, 120),
      image: sanitizeUrl(post.image),
      content: sanitizeStringList(post.content, 60),
    }));

  const reviewsIn = Array.isArray(obj.reviews) ? obj.reviews : [];
  const reviews = reviewsIn
    .filter((rev): rev is Record<string, unknown> => Boolean(rev && typeof rev === 'object'))
    .slice(0, 200)
    .map((rev) => {
      const name = sanitizeText(rev.name, 140);
      const rawRating = Number(rev.rating);
      const rating = Number.isFinite(rawRating)
        ? Math.min(5, Math.max(1, Math.round(rawRating)))
        : 5;
      const rawLikes = Number(rev.likes);
      const likes = Number.isFinite(rawLikes) ? Math.max(0, Math.round(rawLikes)) : 0;
      const avatar = sanitizeUrl(rev.avatar);
      return {
        id: sanitizeText(rev.id, 120) || crypto.randomUUID(),
        name,
        meta: sanitizeText(rev.meta, 120),
        rating,
        timeAgo: sanitizeText(rev.timeAgo, 80),
        isNew: Boolean(rev.isNew),
        text: sanitizeText(rev.text, 2000),
        ...(avatar ? { avatar } : {}),
        initials: sanitizeText(rev.initials, 4) || name.slice(0, 2).toUpperCase(),
        likes,
      };
    });

  const sectionsIn = Array.isArray(obj.customSections) ? obj.customSections : [];
  const customSections = sectionsIn
    .filter((sec): sec is Record<string, unknown> => Boolean(sec && typeof sec === 'object'))
    .slice(0, 40)
    .map((sec) => {
      const theme = sanitizeText(sec.theme, 20);
      const buttonTarget = sanitizeText(sec.buttonTarget, 40);
      const image = sanitizeUrl(sec.image);
      return {
        id: sanitizeText(sec.id, 120) || crypto.randomUUID(),
        title: sanitizeText(sec.title, 200),
        subtitle: sanitizeText(sec.subtitle, 300),
        body: sanitizeText(sec.body, 4000),
        ...(image ? { image } : {}),
        buttonLabel: sanitizeText(sec.buttonLabel, 80),
        buttonTarget: VALID_PAGES.has(buttonTarget) ? buttonTarget : 'contact',
        theme: VALID_THEMES.has(theme) ? theme : 'light',
        enabled: sec.enabled !== false,
      };
    });

  return {
    brand: {
      name: sanitizeText(brandIn.name, 140),
      tagline: sanitizeText(brandIn.tagline, 300),
      phone: sanitizeText(brandIn.phone, 60),
      phoneHref: sanitizeUrl(brandIn.phoneHref, true),
      whatsappHref: sanitizeUrl(brandIn.whatsappHref, false),
      email: sanitizeText(brandIn.email, 200),
      emailHref: sanitizeUrl(brandIn.emailHref, true),
      address: sanitizeText(brandIn.address, 400),
      copyright: sanitizeText(brandIn.copyright, 200),
    },
    hero: {
      titleLine1: sanitizeText(heroIn.titleLine1, 120),
      titleHighlight: sanitizeText(heroIn.titleHighlight, 120),
      titleLine2: sanitizeText(heroIn.titleLine2, 120),
      subtitleLine1: sanitizeText(heroIn.subtitleLine1, 200),
      subtitleLine2: sanitizeText(heroIn.subtitleLine2, 200),
      image: sanitizeUrl(heroIn.image),
      whyChooseTitle: sanitizeText(heroIn.whyChooseTitle, 200),
      whyChooseImage: sanitizeUrl(heroIn.whyChooseImage),
      aboutSummary: sanitizeText(heroIn.aboutSummary, 2000),
      aboutImage: sanitizeUrl(heroIn.aboutImage),
      mission: sanitizeText(heroIn.mission, 600),
      vision: sanitizeText(heroIn.vision, 600),
    },
    whyChoosePoints: sanitizeStringList(obj.whyChoosePoints, 20),
    aboutHighlights: sanitizeStringList(obj.aboutHighlights, 20),
    services,
    products,
    portfolio,
    blogPosts,
    reviews,
    customSections,
  };
}

export function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mime === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/gif') {
    const header = buf.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  if (mime === 'image/webp') {
    const riff = buf.subarray(0, 4).toString('ascii');
    const webp = buf.subarray(8, 12).toString('ascii');
    return riff === 'RIFF' && webp === 'WEBP';
  }
  return false;
}

const KV_PUBLIC_REVIEWS_KEY = 'alharm_public_reviews';
const REVIEW_RATE_LIMIT_MAX = 8;
const reviewRateBuckets = new Map<string, RateBucket>();

export function checkReviewRateLimit(req: ApiRequest): boolean {
  const key = `rev:${getClientIp(req)}`;
  const now = Date.now();
  const current = reviewRateBuckets.get(key);
  if (!current || now > current.resetAt) {
    reviewRateBuckets.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }
  if (current.count >= REVIEW_RATE_LIMIT_MAX) {
    return false;
  }
  current.count += 1;
  return true;
}

export function buildPublicReview(
  nameRaw: unknown,
  textRaw: unknown,
  ratingRaw: unknown
): Record<string, unknown> | { error: string } {
  const name = typeof nameRaw === 'string' ? nameRaw.trim().slice(0, 80) : '';
  const text = typeof textRaw === 'string' ? textRaw.trim().slice(0, 800) : '';
  const numRating = Number(ratingRaw);

  if (name.length < 2) {
    return { error: 'Please enter your name (at least 2 characters).' };
  }
  if (text.length < 5) {
    return { error: 'Please write a short review (at least 5 characters).' };
  }

  const rating = Number.isFinite(numRating)
    ? Math.min(5, Math.max(1, Math.round(numRating)))
    : 5;

  const parts = name.split(/\s+/).filter(Boolean);
  const initials = (
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : name.slice(0, 2)
  ).toUpperCase();

  return {
    id: `rev-${crypto.randomUUID().slice(0, 12)}`,
    name,
    meta: 'Customer Review',
    rating,
    timeAgo: 'Just now',
    isNew: true,
    text,
    initials,
    likes: 0,
  };
}

export async function kvGetContent(): Promise<unknown | null> {
  const kv = getKvConfig();
  if (!kv) return null;
  const res = await fetch(`${kv.url}/get/${KV_CONTENT_KEY}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return null;
  return JSON.parse(data.result);
}

export async function kvSetContent(
  content: Record<string, unknown>
): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', KV_CONTENT_KEY, JSON.stringify(content)]),
  });
  if (!res.ok) {
    throw new Error('Failed to save site content to KV storage.');
  }
}

export async function kvGetPublicReviews(): Promise<Record<string, unknown>[]> {
  const kv = getKvConfig();
  if (!kv) return [];
  const res = await fetch(`${kv.url}/get/${KV_PUBLIC_REVIEWS_KEY}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return [];
  const parsed = JSON.parse(data.result);
  return Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [];
}

export async function kvSetPublicReviews(
  reviews: Record<string, unknown>[]
): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      'SET',
      KV_PUBLIC_REVIEWS_KEY,
      JSON.stringify(reviews.slice(0, 200)),
    ]),
  });
  if (!res.ok) {
    throw new Error('Failed to save public review to KV storage.');
  }
}

export async function kvClearPublicReviews(): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['DEL', KV_PUBLIC_REVIEWS_KEY]),
  }).catch(() => {});
}

const KV_ORDERS_KEY = 'alharm_orders';
const ORDER_RATE_LIMIT_MAX = 15;
const orderRateBuckets = new Map<string, RateBucket>();

export const VALID_ORDER_STATUSES = new Set([
  'pending',
  'confirmed',
  'printing',
  'delivered',
  'cancelled',
]);

export function checkOrderRateLimit(req: ApiRequest): boolean {
  const key = `ord:${getClientIp(req)}`;
  const now = Date.now();
  const current = orderRateBuckets.get(key);
  if (!current || now > current.resetAt) {
    orderRateBuckets.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }
  if (current.count >= ORDER_RATE_LIMIT_MAX) {
    return false;
  }
  current.count += 1;
  return true;
}

export function buildOrderRecord(
  body: Record<string, unknown>
): Record<string, unknown> | { error: string } {
  const customerName = sanitizeText(body.customerName, 100);
  const phone = sanitizeText(body.phone, 40);
  const city = sanitizeText(body.city, 80) || 'Faisalabad';
  const address = sanitizeText(body.address, 400);
  const notes = sanitizeText(body.notes, 600);
  const paymentMethod =
    body.paymentMethod === 'bank-transfer' ? 'bank-transfer' : 'cod';

  if (customerName.length < 2) {
    return { error: 'Please enter your full name.' };
  }
  if (phone.length < 7) {
    return { error: 'Please enter a valid phone or WhatsApp number.' };
  }
  if (address.length < 6) {
    return { error: 'Please enter your delivery address.' };
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0) {
    return { error: 'Your cart is empty.' };
  }

  const items: {
    productId: string;
    title: string;
    variant?: string;
    price: number;
    quantity: number;
    image?: string;
  }[] = [];

  for (const raw of rawItems.slice(0, 40)) {
    if (!raw || typeof raw !== 'object') continue;
    const rec = raw as Record<string, unknown>;
    const title = sanitizeText(rec.title, 200);
    const productId = sanitizeText(rec.productId, 120) || 'item';
    const variant = sanitizeText(rec.variant, 80);
    const image = sanitizeUrl(rec.image);
    const rawPrice = Number(rec.price);
    const rawQty = Number(rec.quantity);
    if (!title || !Number.isFinite(rawPrice) || rawPrice <= 0) continue;
    const price = Math.min(5_000_000, Math.round(rawPrice));
    const quantity = Number.isFinite(rawQty)
      ? Math.min(500, Math.max(1, Math.round(rawQty)))
      : 1;
    items.push({
      productId,
      title,
      ...(variant ? { variant } : {}),
      price,
      quantity,
      ...(image ? { image } : {}),
    });
  }

  if (items.length === 0) {
    return { error: 'No valid products found in your order.' };
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = subtotal >= 5000 ? 0 : 250;
  const total = subtotal + deliveryFee;
  const orderNum = crypto.randomInt(1000, 9999);

  return {
    id: `ORD-${orderNum}-${Date.now().toString(36).slice(-3).toUpperCase()}`,
    customerName,
    phone,
    city,
    address,
    ...(notes ? { notes } : {}),
    paymentMethod,
    items,
    subtotal,
    deliveryFee,
    total,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
}

export async function kvGetOrders(): Promise<Record<string, unknown>[]> {
  const kv = getKvConfig();
  if (!kv) return [];
  const res = await fetch(`${kv.url}/get/${KV_ORDERS_KEY}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return [];
  const parsed = JSON.parse(data.result);
  return Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [];
}

export async function kvSetOrders(
  orders: Record<string, unknown>[]
): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      'SET',
      KV_ORDERS_KEY,
      JSON.stringify(orders.slice(0, 300)),
    ]),
  });
  if (!res.ok) {
    throw new Error('Failed to save orders to KV storage.');
  }
}
