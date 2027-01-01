import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_SITE_CONTENT } from '../data/siteData';
import { ReviewItem, SiteContent } from '../types';

export type StorageMode = 'disk' | 'kv' | 'ephemeral';

export interface AdminStatus {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed' | 'unconfigured';
  storage?: StorageMode;
  hasEmail?: boolean;
  hasPassword?: boolean;
}

interface SiteContentContextValue {
  content: SiteContent;
  loading: boolean;
  authToken: string | null;
  adminEmail: string | null;
  storageMode: StorageMode;
  isAuthenticated: boolean;
  refreshContent: () => Promise<void>;
  fetchAdminStatus: () => Promise<AdminStatus>;
  login: (email: string, password: string) => Promise<void>;
  setupAdmin: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveContent: (next: SiteContent) => Promise<SiteContent>;
  uploadImage: (file: File) => Promise<string>;
  submitReview: (input: {
    name: string;
    rating: number;
    text: string;
  }) => Promise<ReviewItem>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

async function parseJsonResponse<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function mergeContent(raw: Partial<SiteContent> | null | undefined): SiteContent {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_SITE_CONTENT;
  }
  return {
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...(raw.brand || {}) },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(raw.hero || {}) },
    whyChoosePoints: Array.isArray(raw.whyChoosePoints)
      ? raw.whyChoosePoints
      : DEFAULT_SITE_CONTENT.whyChoosePoints,
    aboutHighlights: Array.isArray(raw.aboutHighlights)
      ? raw.aboutHighlights
      : DEFAULT_SITE_CONTENT.aboutHighlights,
    services: Array.isArray(raw.services)
      ? raw.services
      : DEFAULT_SITE_CONTENT.services,
    products: Array.isArray(raw.products)
      ? raw.products
      : DEFAULT_SITE_CONTENT.products,
    portfolio: Array.isArray(raw.portfolio)
      ? raw.portfolio
      : DEFAULT_SITE_CONTENT.portfolio,
    blogPosts: Array.isArray(raw.blogPosts)
      ? raw.blogPosts
      : DEFAULT_SITE_CONTENT.blogPosts,
    reviews: Array.isArray(raw.reviews)
      ? raw.reviews
      : DEFAULT_SITE_CONTENT.reviews,
    customSections: Array.isArray(raw.customSections) ? raw.customSections : [],
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

const LOCAL_REVIEWS_KEY = 'alharm_local_reviews';
const LOCAL_DELETED_REVIEWS_KEY = 'alharm_local_deleted_reviews';

function readLocalReviews(): ReviewItem[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ReviewItem[]) : [];
  } catch {
    return [];
  }
}

function writeLocalReviews(reviews: ReviewItem[]): void {
  try {
    window.localStorage.setItem(
      LOCAL_REVIEWS_KEY,
      JSON.stringify(reviews.slice(0, 200))
    );
  } catch {
    // Ignore storage quota errors.
  }
}

function readLocalDeletedReviewIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(LOCAL_DELETED_REVIEWS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function writeLocalDeletedReviewIds(ids: Set<string>): void {
  try {
    window.localStorage.setItem(
      LOCAL_DELETED_REVIEWS_KEY,
      JSON.stringify(Array.from(ids).slice(-200))
    );
  } catch {
    // Ignore storage quota errors.
  }
}

function mergeReviews(
  extra: ReviewItem[],
  base: ReviewItem[],
  deletedIds?: Set<string>
): ReviewItem[] {
  const seen = new Set<string>();
  const out: ReviewItem[] = [];
  for (const r of [...extra, ...base]) {
    if (!r || !r.id || seen.has(r.id)) continue;
    if (deletedIds && deletedIds.has(r.id)) continue;
    seen.add(r.id);
    out.push(r);
  }
  return out;
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  // Session token is held strictly in React state memory (never localStorage/sessionStorage).
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<StorageMode>('disk');

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await parseJsonResponse<{
        content?: Partial<SiteContent> | null;
        publicReviews?: ReviewItem[];
        storage?: StorageMode;
      }>(res);
      if (!data) return;
      if (data.storage) {
        setStorageMode(data.storage);
      }
      const pending = Array.isArray(data.publicReviews) ? data.publicReviews : [];
      const localReviews =
        data.storage === 'ephemeral' ? readLocalReviews() : [];
      const deletedIds =
        data.storage === 'ephemeral' ? readLocalDeletedReviewIds() : undefined;

      if (data.content) {
        const merged = mergeContent(data.content);
        merged.reviews = mergeReviews(
          [...localReviews, ...pending],
          merged.reviews,
          deletedIds
        );
        setContent(merged);
      } else {
        setContent((prev) => {
          const base =
            prev.reviews.length > 0
              ? prev.reviews
              : DEFAULT_SITE_CONTENT.reviews;
          const nextReviews = mergeReviews(
            [...localReviews, ...pending],
            base,
            deletedIds
          );
          if (
            nextReviews.length === prev.reviews.length &&
            nextReviews.every((r, idx) => r.id === prev.reviews[idx]?.id)
          ) {
            return prev;
          }
          return { ...prev, reviews: nextReviews };
        });
      }
    } catch {
      // Keep default bundled content if API is unavailable.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshContent();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [refreshContent]);

  const fetchAdminStatus = useCallback(async (): Promise<AdminStatus> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch('/api/admin/status', {
        cache: 'no-store',
        signal: controller.signal,
      });
      const data = await parseJsonResponse<AdminStatus>(res);
      if (!res.ok || !data) {
        throw new Error(
          'Admin API is not responding on this deployment. Please redeploy with the updated api/ folder and vercel.json.'
        );
      }
      if (data.storage) {
        setStorageMode(data.storage);
      }
      return data;
    } finally {
      window.clearTimeout(timer);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await parseJsonResponse<{
      token?: string;
      email?: string;
      storage?: StorageMode;
      error?: string;
    }>(res);
    if (!data) {
      throw new Error(
        'Admin server endpoint is missing on this deployment. Please redeploy with the updated api/ folder and vercel.json.'
      );
    }
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'Invalid email or password.');
    }
    if (data.storage) {
      setStorageMode(data.storage);
    }
    setAuthToken(data.token);
    setAdminEmail(data.email || email.trim().toLowerCase());
  }, []);

  const setupAdmin = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await parseJsonResponse<{
      token?: string;
      email?: string;
      error?: string;
    }>(res);
    if (!data) {
      throw new Error(
        'Admin server endpoint is missing on this deployment. Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel Environment Variables.'
      );
    }
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'Could not create admin account.');
    }
    setAuthToken(data.token);
    setAdminEmail(data.email || email.trim().toLowerCase());
  }, []);

  const logout = useCallback(async () => {
    const token = authToken;
    setAuthToken(null);
    setAdminEmail(null);
    if (!token) return;
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Ignore network errors on logout.
    }
  }, [authToken]);

  const saveContent = useCallback(
    async (next: SiteContent): Promise<SiteContent> => {
      if (!authToken) {
        throw new Error('Please log in to save changes.');
      }
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ content: next }),
      });
      const data = await parseJsonResponse<{
        content?: Partial<SiteContent>;
        storage?: StorageMode;
        error?: string;
      }>(res);
      if (res.status === 401) {
        setAuthToken(null);
        setAdminEmail(null);
        throw new Error(data?.error || 'Session expired. Please sign in again.');
      }
      if (!data) {
        throw new Error('Admin save API is unavailable on this deployment.');
      }
      if (!res.ok || !data.content) {
        throw new Error(data.error || 'Failed to save changes.');
      }
      if (data.storage) {
        setStorageMode(data.storage);
      }
      if (data.storage === 'ephemeral') {
        const keptIds = new Set(next.reviews.map((r) => r.id));
        const localReviews = readLocalReviews().filter((r) =>
          keptIds.has(r.id)
        );
        writeLocalReviews(localReviews);
        const deleted = readLocalDeletedReviewIds();
        for (const old of content.reviews) {
          if (!keptIds.has(old.id)) {
            deleted.add(old.id);
          }
        }
        writeLocalDeletedReviewIds(deleted);
      }
      const merged = mergeContent(data.content);
      setContent(merged);
      return merged;
    },
    [authToken, content.reviews]
  );

  const uploadImage = useCallback(
    async (file: File): Promise<string> => {
      if (!authToken) {
        throw new Error('Please log in to upload images.');
      }
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await parseJsonResponse<{
        url?: string;
        error?: string;
      }>(res);
      if (res.status === 401) {
        setAuthToken(null);
        setAdminEmail(null);
        throw new Error(data?.error || 'Session expired. Please sign in again.');
      }
      if (!data) {
        throw new Error('Image upload API is unavailable on this deployment.');
      }
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Failed to upload image.');
      }
      return data.url;
    },
    [authToken]
  );

  const submitReview = useCallback(
    async (input: {
      name: string;
      rating: number;
      text: string;
    }): Promise<ReviewItem> => {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await parseJsonResponse<{
        review?: ReviewItem;
        storage?: StorageMode;
        error?: string;
      }>(res);
      if (!data || !res.ok || !data.review) {
        throw new Error(
          data?.error || 'Could not submit your review. Please try again.'
        );
      }
      if (data.storage) {
        setStorageMode(data.storage);
      }
      const added = data.review;
      if (data.storage === 'ephemeral') {
        const existingLocal = readLocalReviews().filter((r) => r.id !== added.id);
        writeLocalReviews([added, ...existingLocal]);
      }
      setContent((prev) => ({
        ...prev,
        reviews: [added, ...prev.reviews.filter((r) => r.id !== added.id)],
      }));
      return added;
    },
    []
  );

  const value = useMemo<SiteContentContextValue>(
    () => ({
      content,
      loading,
      authToken,
      adminEmail,
      storageMode,
      isAuthenticated: Boolean(authToken),
      refreshContent,
      fetchAdminStatus,
      login,
      setupAdmin,
      logout,
      saveContent,
      uploadImage,
      submitReview,
    }),
    [
      content,
      loading,
      authToken,
      adminEmail,
      storageMode,
      refreshContent,
      fetchAdminStatus,
      login,
      setupAdmin,
      logout,
      saveContent,
      uploadImage,
      submitReview,
    ]
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
