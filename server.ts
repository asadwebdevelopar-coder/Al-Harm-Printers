import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const CONTENT_FILE = path.resolve(DATA_DIR, 'site-content.json');
const PUBLIC_REVIEWS_FILE = path.resolve(DATA_DIR, 'public-reviews.json');
const ORDERS_FILE = path.resolve(DATA_DIR, 'orders.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 15;

interface StoredAuth {
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

interface SessionRecord {
  email: string;
  expiresAt: number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const sessions = new Map<string, SessionRecord>();
const rateBuckets = new Map<string, RateBucket>();

const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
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

async function ensureDirs(): Promise<void> {
  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
}

function cleanTextInput(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u200B-\u200D\uFEFF\r\n]/g, '').trim();
}

function normalizeEmail(value: unknown): string {
  return cleanTextInput(value).toLowerCase();
}

function cleanPassword(value: unknown): string {
  return cleanTextInput(value);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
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

function getEnvAuth(): { email: string; password: string } | null {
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

function readStoredAuthSync(): StoredAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (
      typeof parsed.email === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.email &&
      parsed.salt &&
      parsed.hash
    ) {
      return {
        email: parsed.email.toLowerCase(),
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvAuth()) return 'env';
  if (readStoredAuthSync()) return 'claimed';
  return 'unclaimed';
}

function scryptAsync(password: string, saltHex: string): Promise<Buffer> {
  const saltBuf = Buffer.from(saltHex, 'hex');
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, saltBuf, 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await ensureDirs();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  await fsp.writeFile(tmpPath, payload, { encoding: 'utf8', mode: 0o600 });
  await fsp.rename(tmpPath, filePath);
}

function checkRateLimit(req: Request): boolean {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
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

function purgeExpiredSessions(): void {
  const now = Date.now();
  for (const [token, record] of sessions.entries()) {
    if (now > record.expiresAt) {
      sessions.delete(token);
    }
  }
}

function issueSession(email: string): string {
  purgeExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { email, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  purgeExpiredSessions();
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const session = sessions.get(token);
  if (!session || Date.now() > session.expiresAt) {
    if (token) sessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  (req as Request & { adminEmail?: string }).adminEmail = session.email;
  next();
}

function sanitizeText(value: unknown, maxLen = 5000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeUrl(value: unknown, allowTelMail = false): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, 2000);
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'http:' || protocol === 'https:') {
      return parsed.href;
    }
    if (allowTelMail && (protocol === 'tel:' || protocol === 'mailto:')) {
      return trimmed;
    }
    return '';
  } catch {
    if (allowTelMail && /^(tel:|mailto:)/i.test(trimmed)) {
      return trimmed;
    }
    return '';
  }
}

function sanitizeContent(input: unknown): Record<string, unknown> | null {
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

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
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

async function createApp(): Promise<void> {
  await ensureDirs();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '15mb' }));

  const readPublicReviews = async (): Promise<Record<string, unknown>[]> => {
    try {
      if (!fs.existsSync(PUBLIC_REVIEWS_FILE)) return [];
      const raw = await fsp.readFile(PUBLIC_REVIEWS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [];
    } catch {
      return [];
    }
  };

  app.get('/api/content', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const publicReviews = await readPublicReviews();
      if (!fs.existsSync(CONTENT_FILE)) {
        res.json({ content: null, publicReviews, storage: 'disk' });
        return;
      }
      const raw = await fsp.readFile(CONTENT_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      res.json({ content: parsed, publicReviews, storage: 'disk' });
    } catch {
      res.status(500).json({ error: 'Could not read site content.' });
    }
  });

  app.post('/api/reviews', async (req: Request, res: Response) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({
        error: 'Too many reviews submitted recently. Please try again later.',
      });
      return;
    }

    const name =
      typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
    const text =
      typeof req.body?.text === 'string'
        ? req.body.text.trim().slice(0, 800)
        : '';
    const numRating = Number(req.body?.rating);

    if (name.length < 2) {
      res
        .status(400)
        .json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (text.length < 5) {
      res
        .status(400)
        .json({ error: 'Please write a short review (at least 5 characters).' });
      return;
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

    const newReview: Record<string, unknown> = {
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

    try {
      if (fs.existsSync(CONTENT_FILE)) {
        const raw = await fsp.readFile(CONTENT_FILE, 'utf8');
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const prevReviews = Array.isArray(parsed.reviews)
          ? (parsed.reviews as Record<string, unknown>[])
          : [];
        const updated = {
          ...parsed,
          reviews: [newReview, ...prevReviews].slice(0, 200),
        };
        await writeJsonAtomic(CONTENT_FILE, updated);
        res.status(201).json({ review: newReview, storage: 'disk' });
        return;
      }

      const pending = await readPublicReviews();
      await writeJsonAtomic(
        PUBLIC_REVIEWS_FILE,
        [newReview, ...pending].slice(0, 200)
      );
      res.status(201).json({ review: newReview, storage: 'disk' });
    } catch {
      res.status(500).json({ error: 'Failed to save your review.' });
    }
  });

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const mode = getAuthMode();
    res.json({
      configured: mode !== 'unclaimed',
      mode,
      storage: 'disk',
    });
  });

  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Please try again later.' });
      return;
    }

    const mode = getAuthMode();
    if (mode !== 'unclaimed') {
      res.status(403).json({ error: 'Admin account is already configured.' });
      return;
    }

    const email = normalizeEmail(req.body?.email);
    const password = cleanPassword(req.body?.password);

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 200) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const derived = await scryptAsync(password, salt);
    const authData: StoredAuth = {
      email,
      salt,
      hash: derived.toString('hex'),
      createdAt: new Date().toISOString(),
    };

    try {
      await writeJsonAtomic(AUTH_FILE, authData);
      const token = issueSession(email);
      res.status(201).json({ token, email });
    } catch {
      res.status(500).json({ error: 'Failed to save admin account.' });
    }
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const email = normalizeEmail(req.body?.email);
    const password = cleanPassword(req.body?.password);

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envAuth = getEnvAuth();
    if (envAuth) {
      const emailOk = timingSafeStringEqual(email, envAuth.email);
      const passOk = timingSafeStringEqual(password, envAuth.password);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = issueSession(envAuth.email);
      res.json({ token, email: envAuth.email });
      return;
    }

    const stored = readStoredAuthSync();
    if (!stored) {
      res.status(409).json({
        error: 'Admin account is not set up yet. Please create it first.',
      });
      return;
    }

    try {
      const emailOk = timingSafeStringEqual(email, stored.email);
      const derived = await scryptAsync(password, stored.salt);
      const storedHashBuf = Buffer.from(stored.hash, 'hex');
      const passOk =
        derived.length === storedHashBuf.length &&
        crypto.timingSafeEqual(derived, storedHashBuf);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = issueSession(stored.email);
      res.json({ token, email: stored.email });
    } catch {
      res.status(500).json({ error: 'Authentication error.' });
    }
  });

  app.get('/api/admin/me', requireAdmin, (req: Request, res: Response) => {
    const email = (req as Request & { adminEmail?: string }).adminEmail || '';
    res.json({ email });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ ok: true });
  });

  app.put('/api/admin/content', requireAdmin, async (req: Request, res: Response) => {
    const sanitized = sanitizeContent(req.body?.content);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid content payload.' });
      return;
    }
    try {
      await writeJsonAtomic(CONTENT_FILE, sanitized);
      if (fs.existsSync(PUBLIC_REVIEWS_FILE)) {
        await fsp.unlink(PUBLIC_REVIEWS_FILE).catch(() => {});
      }
      res.json({ content: sanitized, storage: 'disk' });
    } catch {
      res.status(500).json({ error: 'Failed to save site content.' });
    }
  });

  const VALID_ORDER_STATUSES = new Set([
    'pending',
    'confirmed',
    'printing',
    'delivered',
    'cancelled',
  ]);

  const readOrders = async (): Promise<Record<string, unknown>[]> => {
    try {
      if (!fs.existsSync(ORDERS_FILE)) return [];
      const raw = await fsp.readFile(ORDERS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [];
    } catch {
      return [];
    }
  };

  app.post('/api/orders', async (req: Request, res: Response) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({
        error: 'Too many orders submitted recently. Please try again later.',
      });
      return;
    }

    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const customerName = sanitizeText(body.customerName, 100);
    const phone = sanitizeText(body.phone, 40);
    const city = sanitizeText(body.city, 80) || 'Faisalabad';
    const address = sanitizeText(body.address, 400);
    const notes = sanitizeText(body.notes, 600);
    const paymentMethod =
      body.paymentMethod === 'bank-transfer' ? 'bank-transfer' : 'cod';

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (phone.length < 7) {
      res
        .status(400)
        .json({ error: 'Please enter a valid phone or WhatsApp number.' });
      return;
    }
    if (address.length < 6) {
      res.status(400).json({ error: 'Please enter your delivery address.' });
      return;
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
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
      res.status(400).json({ error: 'No valid products found in your order.' });
      return;
    }

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = subtotal >= 5000 ? 0 : 250;
    const total = subtotal + deliveryFee;
    const orderNum = crypto.randomInt(1000, 9999);

    const newOrder: Record<string, unknown> = {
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

    try {
      const existing = await readOrders();
      await writeJsonAtomic(ORDERS_FILE, [newOrder, ...existing].slice(0, 300));
      res.status(201).json({ order: newOrder, storage: 'disk' });
    } catch {
      res.status(500).json({ error: 'Failed to place your order.' });
    }
  });

  app.get('/api/admin/orders', requireAdmin, async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const orders = await readOrders();
      res.json({ orders, storage: 'disk' });
    } catch {
      res.status(500).json({ error: 'Could not load orders.' });
    }
  });

  app.patch('/api/admin/orders', requireAdmin, async (req: Request, res: Response) => {
    const id = sanitizeText(req.body?.id, 80);
    const status = sanitizeText(req.body?.status, 40);
    if (!id || !VALID_ORDER_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid order id or status.' });
      return;
    }
    try {
      const existing = await readOrders();
      let found = false;
      const updated = existing.map((o) => {
        if (o.id === id) {
          found = true;
          return { ...o, status };
        }
        return o;
      });
      if (!found) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      await writeJsonAtomic(ORDERS_FILE, updated);
      res.json({ orders: updated, storage: 'disk' });
    } catch {
      res.status(500).json({ error: 'Failed to update order status.' });
    }
  });

  app.delete('/api/admin/orders', requireAdmin, async (req: Request, res: Response) => {
    const id = sanitizeText(req.query?.id || req.body?.id, 80);
    if (!id) {
      res.status(400).json({ error: 'Order id is required.' });
      return;
    }
    try {
      const existing = await readOrders();
      const filtered = existing.filter((o) => o.id !== id);
      await writeJsonAtomic(ORDERS_FILE, filtered);
      res.json({ orders: filtered, storage: 'disk' });
    } catch {
      res.status(500).json({ error: 'Failed to delete order.' });
    }
  });

  app.post('/api/admin/upload', requireAdmin, async (req: Request, res: Response) => {
    const rawDataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(
      rawDataUrl
    );
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, WEBP, and GIF images are supported.' });
      return;
    }
    const mime = match[1];
    const ext = ALLOWED_IMAGE_TYPES.get(mime);
    if (!ext) {
      res.status(400).json({ error: 'Unsupported image format.' });
      return;
    }

    const buf = Buffer.from(match[2], 'base64');
    if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image must be smaller than 8 MB.' });
      return;
    }
    if (!matchesMagicBytes(buf, mime)) {
      res.status(400).json({ error: 'Uploaded file does not match image format.' });
      return;
    }

    const fileName = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    try {
      await ensureDirs();
      await fsp.writeFile(targetPath, buf);
      res.status(201).json({ url: `/uploads/${fileName}` });
    } catch {
      res.status(500).json({ error: 'Failed to save image.' });
    }
  });

  app.get('/uploads/:name', (req: Request, res: Response) => {
    const safeName = path.basename(String(req.params.name || ''));
    if (!/^[a-f0-9-]+\.(png|jpg|webp|gif)$/i.test(safeName)) {
      res.status(404).end();
      return;
    }
    const filePath = path.resolve(UPLOADS_DIR, safeName);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(404).end();
      return;
    }
    if (!fs.existsSync(filePath)) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(filePath);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Al Harm Printers server running on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
