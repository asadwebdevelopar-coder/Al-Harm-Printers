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
import { SiteContent } from '../types';

export interface AdminStatus {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}

interface SiteContentContextValue {
  content: SiteContent;
  loading: boolean;
  authToken: string | null;
  adminEmail: string | null;
  isAuthenticated: boolean;
  refreshContent: () => Promise<void>;
  fetchAdminStatus: () => Promise<AdminStatus>;
  login: (email: string, password: string) => Promise<void>;
  setupAdmin: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveContent: (next: SiteContent) => Promise<SiteContent>;
  uploadImage: (file: File) => Promise<string>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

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

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  // Session token is held strictly in React state memory (never localStorage/sessionStorage).
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { content?: Partial<SiteContent> | null };
      if (data.content) {
        setContent(mergeContent(data.content));
      } else {
        setContent(DEFAULT_SITE_CONTENT);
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
    const res = await fetch('/api/admin/status', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Could not check admin status.');
    }
    return (await res.json()) as AdminStatus;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      email?: string;
      error?: string;
    };
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'Invalid email or password.');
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
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      email?: string;
      error?: string;
    };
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
      const data = (await res.json().catch(() => ({}))) as {
        content?: Partial<SiteContent>;
        error?: string;
      };
      if (res.status === 401) {
        setAuthToken(null);
        setAdminEmail(null);
        throw new Error(data.error || 'Session expired. Please sign in again.');
      }
      if (!res.ok || !data.content) {
        throw new Error(data.error || 'Failed to save changes.');
      }
      const merged = mergeContent(data.content);
      setContent(merged);
      return merged;
    },
    [authToken]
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
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (res.status === 401) {
        setAuthToken(null);
        setAdminEmail(null);
        throw new Error(data.error || 'Session expired. Please sign in again.');
      }
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Failed to upload image.');
      }
      return data.url;
    },
    [authToken]
  );

  const value = useMemo<SiteContentContextValue>(
    () => ({
      content,
      loading,
      authToken,
      adminEmail,
      isAuthenticated: Boolean(authToken),
      refreshContent,
      fetchAdminStatus,
      login,
      setupAdmin,
      logout,
      saveContent,
      uploadImage,
    }),
    [
      content,
      loading,
      authToken,
      adminEmail,
      refreshContent,
      fetchAdminStatus,
      login,
      setupAdmin,
      logout,
      saveContent,
      uploadImage,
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
