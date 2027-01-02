import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatPkr,
  readLocalOrders,
  writeLocalOrders,
} from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';
import {
  deleteOrderInSupabase,
  fetchOrdersFromSupabase,
  updateOrderStatusInSupabase,
} from '../lib/supabaseStore';
import {
  BlogPost,
  CustomSectionItem,
  OrderRecord,
  OrderStatus,
  PageRoute,
  PortfolioCategory,
  PortfolioItem,
  ProductItem,
  ReviewItem,
  ServiceItem,
  ServiceSubProduct,
  SiteContent,
} from '../types';

type AdminTab =
  | 'dashboard'
  | 'brand'
  | 'services'
  | 'products'
  | 'orders'
  | 'gallery'
  | 'blog'
  | 'reviews'
  | 'sections';

interface AdminPanelProps {
  onClose: () => void;
}

const PORTFOLIO_CAT_OPTIONS: Exclude<PortfolioCategory, 'All'>[] = [
  'Flex Printing',
  'Business Cards',
  'Wedding Cards',
  'Others',
];

const ROUTE_OPTIONS: { value: PageRoute; label: string }[] = [
  { value: 'home', label: 'Home' },
  { value: 'services', label: 'Services' },
  { value: 'products', label: 'Products' },
  { value: 'custom-printing', label: 'Custom Printing' },
  { value: 'portfolio', label: 'Portfolio / Gallery' },
  { value: 'blog', label: 'Blog' },
  { value: 'about', label: 'About Us' },
  { value: 'reviews', label: 'Reviews' },
  { value: 'contact', label: 'Contact' },
];

function slugifyId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function cloneContent(src: SiteContent): SiteContent {
  return JSON.parse(JSON.stringify(src)) as SiteContent;
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  uploadImage: (file: File) => Promise<string>;
  onError: (msg: string) => void;
}

function ImageField({
  label,
  value,
  onChange,
  uploadImage,
  onError,
}: ImageFieldProps) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-[12.5px] font-semibold text-slate-700">
        {label}
      </label>
      <div className="flex items-start gap-3">
        <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-slate-400" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/... or https://..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
          />
          <label className="inline-flex items-center gap-1.5 bg-[#eef5ff] hover:bg-[#dbeaff] text-[#0e5bd8] font-semibold text-[12.5px] px-3 py-1.5 rounded-lg cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFile}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

export function AdminPanel({ onClose }: AdminPanelProps) {
  const {
    content,
    authToken,
    authMode,
    adminEmail,
    storageMode,
    refreshContent,
    saveContent,
    uploadImage,
    logout,
  } = useSiteContent();
  const [draft, setDraft] = useState<SiteContent>(() => cloneContent(content));
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    content.services[0]?.id || ''
  );
  const [saving, setSaving] = useState(false);
  const [refreshingReviews, setRefreshingReviews] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const draftRef = useRef<SiteContent>(draft);
  const versionRef = useRef(0);
  const lastSavedVersionRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef<Promise<boolean> | null>(null);
  const deletedReviewIdsRef = useRef<Set<string>>(new Set());

  const fetchOrders = useCallback(async () => {
    if (!authToken) return;
    setLoadingOrders(true);
    try {
      if (authMode === 'supabase') {
        const supaOrders = await fetchOrdersFromSupabase();
        setOrders(supaOrders);
        return;
      }
      if (authMode === 'supabase-unseeded') {
        setOrders(readLocalOrders());
        return;
      }

      const res = await fetch('/api/admin/orders', {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        orders?: OrderRecord[];
        storage?: string;
      };
      if (data.storage === 'ephemeral') {
        setOrders(readLocalOrders());
      } else if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch {
      if (storageMode === 'ephemeral') {
        setOrders(readLocalOrders());
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [authToken, authMode, storageMode]);

  const handleUpdateOrderStatus = useCallback(
    async (id: string, status: OrderStatus) => {
      if (!authToken) return;
      setOrders((prev) => {
        const next = prev.map((o) => (o.id === id ? { ...o, status } : o));
        if (storageMode === 'ephemeral') writeLocalOrders(next);
        return next;
      });
      try {
        if (authMode === 'supabase') {
          await updateOrderStatusInSupabase(id, status);
          setToast({
            type: 'success',
            text: `Order ${id} marked as ${status} in Supabase.`,
          });
          return;
        }
        const res = await fetch('/api/admin/orders', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ id, status }),
        });
        if (!res.ok) {
          throw new Error('Could not update order status.');
        }
        setToast({ type: 'success', text: `Order ${id} marked as ${status}.` });
      } catch (err) {
        setToast({
          type: 'error',
          text:
            err instanceof Error
              ? err.message
              : 'Could not update order status.',
        });
      }
    },
    [authToken, authMode, storageMode]
  );

  const handleDeleteOrder = useCallback(
    async (id: string) => {
      if (!authToken) return;
      setOrders((prev) => {
        const next = prev.filter((o) => o.id !== id);
        if (storageMode === 'ephemeral') writeLocalOrders(next);
        return next;
      });
      try {
        if (authMode === 'supabase') {
          await deleteOrderInSupabase(id);
          setToast({ type: 'success', text: `Order ${id} removed from Supabase.` });
          return;
        }
        await fetch(`/api/admin/orders?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        });
        setToast({ type: 'success', text: `Order ${id} removed.` });
      } catch {
        // ignore network error
      }
    },
    [authToken, authMode, storageMode]
  );

  useEffect(() => {
    void refreshContent();
    void fetchOrders();
  }, [refreshContent, fetchOrders]);

  useEffect(() => {
    if (activeTab === 'reviews') {
      void refreshContent();
    }
    if (activeTab === 'orders') {
      void fetchOrders();
    }
  }, [activeTab, refreshContent, fetchOrders]);

  // Merge newly submitted customer reviews into draft.reviews without losing
  // in-progress edits or bringing back reviews removed in this admin session.
  useEffect(() => {
    setDraft((prev) => {
      const existingIds = new Set(prev.reviews.map((r) => r.id));
      const newlyArrived = content.reviews.filter(
        (r) => !existingIds.has(r.id) && !deletedReviewIdsRef.current.has(r.id)
      );
      if (newlyArrived.length === 0) return prev;
      const next: SiteContent = {
        ...prev,
        reviews: [...newlyArrived, ...prev.reviews],
      };
      draftRef.current = next;
      return next;
    });
  }, [content.reviews]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (
      activeTab === 'services' &&
      !draft.services.some((s) => s.id === selectedServiceId)
    ) {
      setSelectedServiceId(draft.services[0]?.id || '');
    }
  }, [activeTab, draft.services, selectedServiceId]);

  const flushSave = useCallback(
    async (showSuccessToast = false): Promise<boolean> => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      if (inFlightRef.current) {
        return inFlightRef.current;
      }

      if (versionRef.current === lastSavedVersionRef.current) {
        if (showSuccessToast) {
          setToast({
            type: 'success',
            text: 'All changes are already live on the website!',
          });
        }
        return true;
      }

      const run = async (): Promise<boolean> => {
        setSaving(true);
        setSaveError(null);
        let ok = true;

        try {
          while (lastSavedVersionRef.current < versionRef.current) {
            const targetVersion = versionRef.current;
            const snapshot = draftRef.current;
            await saveContent(snapshot);
            lastSavedVersionRef.current = targetVersion;
            setLastSavedAt(
              new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            );
          }
          setDirty(false);
          if (showSuccessToast) {
            setToast({
              type: 'success',
              text: 'All changes saved and live on the website!',
            });
          }
        } catch (err) {
          ok = false;
          const msg =
            err instanceof Error ? err.message : 'Failed to save changes.';
          setSaveError(msg);
          setToast({ type: 'error', text: msg });
        } finally {
          setSaving(false);
          inFlightRef.current = null;
        }
        return ok;
      };

      const promise = run();
      inFlightRef.current = promise;
      return promise;
    },
    [saveContent]
  );

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const updateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    const next = updater(draftRef.current);
    draftRef.current = next;
    versionRef.current += 1;
    setDraft(next);
    setDirty(true);
    setSaveError(null);

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      void flushSave(false);
    }, 500);
  };

  const handleError = (msg: string) => {
    setToast({ type: 'error', text: msg });
  };

  const handleSave = async () => {
    await flushSave(true);
  };

  const handleClose = async () => {
    if (dirty || versionRef.current > lastSavedVersionRef.current || inFlightRef.current) {
      await flushSave(false);
    }
    onClose();
  };

  const handleLogout = async () => {
    if (dirty || versionRef.current > lastSavedVersionRef.current || inFlightRef.current) {
      await flushSave(false);
    }
    await logout();
    onClose();
  };

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'brand', label: 'Brand & Home', icon: Settings },
    { id: 'services', label: 'Services & Products', icon: Briefcase },
    { id: 'products', label: 'Products Page', icon: Package },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'blog', label: 'Blog', icon: BookOpen },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'sections', label: 'Custom Sections', icon: LayoutTemplate },
  ];

  const totalSubProducts = draft.services.reduce(
    (sum, s) => sum + s.subProducts.length,
    0
  );

  const selectedService =
    draft.services.find((s) => s.id === selectedServiceId) || null;

  const updateService = (
    serviceId: string,
    fn: (srv: ServiceItem) => ServiceItem
  ) => {
    updateDraft((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? fn(s) : s)),
    }));
  };

  const addService = () => {
    const newId = slugifyId('service');
    const newService: ServiceItem = {
      id: newId,
      title: 'New Printing Service',
      description: 'Short description for this service.',
      image: '',
      details: ['Premium quality printing', 'Fast turnaround'],
      turnaround: '2–3 working days',
      showOnHome: true,
      subProducts: [],
    };
    updateDraft((prev) => ({
      ...prev,
      services: [...prev.services, newService],
    }));
    setSelectedServiceId(newId);
    setActiveTab('services');
  };

  const addSubProduct = (serviceId: string) => {
    const newProd: ServiceSubProduct = {
      id: slugifyId('item'),
      name: 'New Product Item',
      description: 'Describe material, finish, and printing options.',
      spec: 'Custom Sizes · Full Color',
      turnaround: '2–3 days',
      image: '',
      imageFit: 'cover',
    };
    updateService(serviceId, (srv) => ({
      ...srv,
      subProducts: [newProd, ...srv.subProducts],
    }));
  };

  const addCatalogProduct = () => {
    const item: ProductItem = {
      id: slugifyId('prod'),
      title: 'New Product',
      subtitle: 'Custom Printing',
      category: 'Packaging',
      price: 1500,
      unitLabel: 'per pack',
      inStock: true,
      variants: ['Standard Pack', 'Bulk Pack'],
      image: '',
      specs: 'High-quality custom finish',
    };
    updateDraft((prev) => ({ ...prev, products: [item, ...prev.products] }));
  };

  const addPortfolioItem = () => {
    const item: PortfolioItem = {
      id: slugifyId('port'),
      title: 'New Gallery Project',
      category: 'Others',
      image: '',
      client: 'Faisalabad Client',
    };
    updateDraft((prev) => ({ ...prev, portfolio: [item, ...prev.portfolio] }));
  };

  const addBlogPost = () => {
    const post: BlogPost = {
      id: slugifyId('post'),
      title: 'New Printing Guide Article',
      excerpt: 'Write a short summary for your article.',
      category: 'Printing Press',
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      readTime: '3 min read',
      author: draft.brand.name,
      image: '',
      content: ['Write your article paragraph here.'],
    };
    updateDraft((prev) => ({ ...prev, blogPosts: [post, ...prev.blogPosts] }));
  };

  const addReview = () => {
    const rev: ReviewItem = {
      id: slugifyId('rev'),
      name: 'Customer Name',
      meta: '1 review',
      rating: 5,
      timeAgo: 'Just now',
      isNew: true,
      text: 'Great printing quality and fast delivery!',
      initials: 'CN',
      likes: 0,
    };
    updateDraft((prev) => ({ ...prev, reviews: [rev, ...prev.reviews] }));
  };

  const addCustomSection = () => {
    const sec: CustomSectionItem = {
      id: slugifyId('sec'),
      title: 'Special Printing Offer',
      subtitle: 'Limited time deal for Faisalabad businesses',
      body: 'Write details about your new section, promotion, announcement, or custom printing service here.',
      image: '',
      buttonLabel: 'Get Quote',
      buttonTarget: 'contact',
      theme: 'tinted',
      enabled: true,
    };
    updateDraft((prev) => ({
      ...prev,
      customSections: [...prev.customSections, sec],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#f4f7fb] flex flex-col overflow-hidden">
      {/* Top Bar */}
      <header className="bg-[#06183a] text-white px-4 sm:px-6 h-16 flex items-center justify-between gap-4 shrink-0 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-[#0e5bd8] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-white" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-[17px] leading-tight truncate">
              {draft.brand.name} — Admin Panel
            </h1>
            <p className="text-[12px] text-blue-200 truncate">
              {adminEmail || 'Signed in'}
              {saving
                ? ' · Saving to website...'
                : saveError
                ? ' · Save failed (click Save)'
                : dirty
                ? ' · Updating website...'
                : lastSavedAt
                ? ` · Live on website (${lastSavedAt})`
                : ' · Auto-save enabled'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={`inline-flex items-center gap-1.5 font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              saveError
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                : dirty
                ? 'bg-[#22c55e] hover:bg-[#16a34a] text-white shadow-sm'
                : 'bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white'
            } disabled:opacity-60`}
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">
              {saving ? 'Saving...' : 'Save All Changes'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleClose()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 disabled:opacity-60 text-white font-semibold text-[13.5px] px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
            title="View Live Site"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden md:inline">View Site</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 bg-red-500/90 hover:bg-red-600 text-white font-semibold text-[13.5px] px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </header>

      {authMode === 'supabase-unseeded' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2 text-[12.5px] text-amber-900 text-center shrink-0">
          Logged in with Supabase Auth! Run{' '}
          <span className="font-mono font-semibold">database/schema.sql</span>{' '}
          in your Supabase SQL Editor (and add your email to{' '}
          <span className="font-mono font-semibold">admin_users</span>) to save
          edits &amp; orders to Supabase.
        </div>
      )}

      {storageMode === 'supabase' && authMode !== 'supabase-unseeded' && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 sm:px-6 py-2 text-[12.5px] text-emerald-900 text-center shrink-0">
          Connected to <strong>Supabase</strong> — all products, services,
          reviews, orders, and edits sync live with your database.
        </div>
      )}

      {storageMode === 'ephemeral' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2 text-[12.5px] text-amber-900 text-center shrink-0">
          Vercel temporary mode: edits show in this browser right away, but to
          save them permanently for all visitors, connect{' '}
          <span className="font-mono font-semibold">KV_REST_API_URL</span> &amp;{' '}
          <span className="font-mono font-semibold">KV_REST_API_TOKEN</span>{' '}
          (Upstash / Vercel KV) in Vercel Environment Variables and redeploy.
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl px-4 py-3 shadow-lg border text-[13.5px] font-semibold flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Main layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="bg-white border-b lg:border-b-0 lg:border-r border-slate-200 lg:w-60 shrink-0 overflow-x-auto lg:overflow-y-auto">
          <nav className="flex lg:flex-col p-2 sm:p-3 gap-1">
            {tabs.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#0e5bd8] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6 pb-16">
            {/* DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                    Website Overview
                  </h2>
                  <p className="text-[14px] text-slate-600 mt-1">
                    Manage every product, image, service, gallery item, blog post,
                    review, and custom section on {draft.brand.name}.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Services',
                      count: draft.services.length,
                      tab: 'services' as AdminTab,
                    },
                    {
                      label: 'Service Items',
                      count: totalSubProducts,
                      tab: 'services' as AdminTab,
                    },
                    {
                      label: 'Products Page',
                      count: draft.products.length,
                      tab: 'products' as AdminTab,
                    },
                    {
                      label: 'Gallery Photos',
                      count: draft.portfolio.length,
                      tab: 'gallery' as AdminTab,
                    },
                    {
                      label: 'Blog Articles',
                      count: draft.blogPosts.length,
                      tab: 'blog' as AdminTab,
                    },
                    {
                      label: 'Reviews',
                      count: draft.reviews.length,
                      tab: 'reviews' as AdminTab,
                    },
                    {
                      label: 'Custom Sections',
                      count: draft.customSections.length,
                      tab: 'sections' as AdminTab,
                    },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className="text-left bg-white rounded-xl border border-slate-200 p-4 hover:border-[#0e5bd8] hover:shadow-sm cursor-pointer transition-all"
                    >
                      <p className="text-[13px] font-medium text-slate-500">
                        {stat.label}
                      </p>
                      <p className="font-display font-extrabold text-[28px] text-[#0a2351] mt-1 tabular-nums">
                        {stat.count}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
                  <h3 className="font-display font-bold text-[18px] text-[#0a2351] mb-4">
                    Quick Actions
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={addService}
                      className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Service
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addCatalogProduct();
                        setActiveTab('products');
                      }}
                      className="inline-flex items-center gap-1.5 bg-[#eef5ff] hover:bg-[#dbeaff] text-[#0e5bd8] font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Product Card
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addPortfolioItem();
                        setActiveTab('gallery');
                      }}
                      className="inline-flex items-center gap-1.5 bg-[#eef5ff] hover:bg-[#dbeaff] text-[#0e5bd8] font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Gallery Image
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addCustomSection();
                        setActiveTab('sections');
                      }}
                      className="inline-flex items-center gap-1.5 bg-[#eef5ff] hover:bg-[#dbeaff] text-[#0e5bd8] font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Custom Section
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* BRAND & HOME */}
            {activeTab === 'brand' && (
              <div className="space-y-6">
                <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                  Brand, Contact &amp; Home Page
                </h2>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <h3 className="font-display font-bold text-[17px] text-[#0a2351]">
                    Business &amp; Contact Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(
                      [
                        ['name', 'Brand Name'],
                        ['tagline', 'Tagline'],
                        ['phone', 'Phone Display'],
                        ['phoneHref', 'Phone Link (tel:...)'],
                        ['whatsappHref', 'WhatsApp Link (https://wa.me/...)'],
                        ['email', 'Contact Email'],
                        ['emailHref', 'Email Link (mailto:...)'],
                        ['copyright', 'Footer Copyright'],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                          {label}
                        </label>
                        <input
                          type="text"
                          value={draft.brand[key]}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              brand: { ...prev.brand, [key]: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                      Shop Address
                    </label>
                    <input
                      type="text"
                      value={draft.brand.address}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, address: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                    />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <h3 className="font-display font-bold text-[17px] text-[#0a2351]">
                    Hero Section
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {(
                      [
                        ['titleLine1', 'Headline Line 1'],
                        ['titleHighlight', 'Highlighted Word (Blue)'],
                        ['titleLine2', 'Headline Line 2'],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                          {label}
                        </label>
                        <input
                          type="text"
                          value={draft.hero[key]}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, [key]: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#0e5bd8]"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                        Subtitle Line 1
                      </label>
                      <input
                        type="text"
                        value={draft.hero.subtitleLine1}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, subtitleLine1: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#0e5bd8]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                        Subtitle Line 2
                      </label>
                      <input
                        type="text"
                        value={draft.hero.subtitleLine2}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, subtitleLine2: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#0e5bd8]"
                      />
                    </div>
                  </div>
                  <ImageField
                    label="Hero Banner Image"
                    value={draft.hero.image}
                    onChange={(url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, image: url },
                      }))
                    }
                    uploadImage={uploadImage}
                    onError={handleError}
                  />
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <h3 className="font-display font-bold text-[17px] text-[#0a2351]">
                    Why Choose Section &amp; About Us
                  </h3>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                      Why Choose Heading
                    </label>
                    <input
                      type="text"
                      value={draft.hero.whyChooseTitle}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, whyChooseTitle: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <ImageField
                    label="Why Choose Side Image"
                    value={draft.hero.whyChooseImage}
                    onChange={(url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, whyChooseImage: url },
                      }))
                    }
                    uploadImage={uploadImage}
                    onError={handleError}
                  />
                  <div>
                    <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                      Why Choose Bullet Points (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={draft.whyChoosePoints.join('\n')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          whyChoosePoints: e.target.value
                            .split('\n')
                            .map((line) => line.trim()),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                    />
                  </div>

                  <hr className="border-slate-100" />

                  <div>
                    <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                      About Page Summary
                    </label>
                    <textarea
                      rows={3}
                      value={draft.hero.aboutSummary}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, aboutSummary: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <ImageField
                    label="About Page Photo"
                    value={draft.hero.aboutImage}
                    onChange={(url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, aboutImage: url },
                      }))
                    }
                    uploadImage={uploadImage}
                    onError={handleError}
                  />
                  <div>
                    <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                      About Highlights (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={draft.aboutHighlights.join('\n')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          aboutHighlights: e.target.value
                            .split('\n')
                            .map((line) => line.trim()),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                        Our Mission
                      </label>
                      <textarea
                        rows={2}
                        value={draft.hero.mission}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, mission: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                        Our Vision
                      </label>
                      <textarea
                        rows={2}
                        value={draft.hero.vision}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, vision: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SERVICES & SUB-PRODUCTS */}
            {activeTab === 'services' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                      Services &amp; Inside Products
                    </h2>
                    <p className="text-[13.5px] text-slate-600">
                      Shows on <strong>Home Page</strong> &amp;{' '}
                      <strong>Services Page</strong>. Click any service to edit
                      its cover image, details, and products inside it.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addService}
                    className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Service
                  </button>
                </div>

                {/* Service selector pills */}
                <div className="flex flex-wrap gap-2">
                  {draft.services.map((srv) => {
                    const active = srv.id === selectedServiceId;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => setSelectedServiceId(srv.id)}
                        className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#0a2351] text-white'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0e5bd8]'
                        }`}
                      >
                        {srv.title}{' '}
                        <span className="opacity-70">
                          ({srv.subProducts.length})
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedService && (
                  <div className="space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-display font-bold text-[18px] text-[#0a2351]">
                          Edit Service: {selectedService.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            if (draft.services.length <= 1) return;
                            updateDraft((prev) => ({
                              ...prev,
                              services: prev.services.filter(
                                (s) => s.id !== selectedService.id
                              ),
                            }));
                          }}
                          disabled={draft.services.length <= 1}
                          className="inline-flex items-center gap-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40 font-semibold text-[13px] px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete Service
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                            Service Title
                          </label>
                          <input
                            type="text"
                            value={selectedService.title}
                            onChange={(e) =>
                              updateService(selectedService.id, (s) => ({
                                ...s,
                                title: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                            Turnaround Time
                          </label>
                          <input
                            type="text"
                            value={selectedService.turnaround}
                            onChange={(e) =>
                              updateService(selectedService.id, (s) => ({
                                ...s,
                                turnaround: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                          Short Description
                        </label>
                        <input
                          type="text"
                          value={selectedService.description}
                          onChange={(e) =>
                            updateService(selectedService.id, (s) => ({
                              ...s,
                              description: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                        />
                      </div>

                      <ImageField
                        label="Service Cover Image"
                        value={selectedService.image}
                        onChange={(url) =>
                          updateService(selectedService.id, (s) => ({
                            ...s,
                            image: url,
                          }))
                        }
                        uploadImage={uploadImage}
                        onError={handleError}
                      />

                      <div>
                        <label className="block text-[12.5px] font-semibold text-slate-700 mb-1">
                          Highlight Bullets (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={selectedService.details.join('\n')}
                          onChange={(e) =>
                            updateService(selectedService.id, (s) => ({
                              ...s,
                              details: e.target.value.split('\n'),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.5px]"
                        />
                      </div>

                      <label className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedService.showOnHome !== false}
                          onChange={(e) =>
                            updateService(selectedService.id, (s) => ({
                              ...s,
                              showOnHome: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 accent-[#0e5bd8]"
                        />
                        Show on Home Page &amp; Footer
                      </label>
                    </div>

                    {/* Sub-Products */}
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-display font-bold text-[19px] text-[#0a2351]">
                          Products inside {selectedService.title} (
                          {selectedService.subProducts.length})
                        </h3>
                        <button
                          type="button"
                          onClick={() => addSubProduct(selectedService.id)}
                          className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Add Product
                        </button>
                      </div>

                      {selectedService.subProducts.length === 0 ? (
                        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-[14px] text-slate-500">
                          No products inside this service yet. Click &quot;Add
                          Product&quot; to add one.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-4">
                          {selectedService.subProducts.map((sp) => (
                            <div
                              key={sp.id}
                              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <p className="font-display font-bold text-[15.5px] text-[#0a2351]">
                                  {sp.name || 'Untitled Product'}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateService(selectedService.id, (s) => ({
                                      ...s,
                                      subProducts: s.subProducts.filter(
                                        (x) => x.id !== sp.id
                                      ),
                                    }))
                                  }
                                  className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                                  title="Delete product"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                                    Product Name
                                  </label>
                                  <input
                                    type="text"
                                    value={sp.name}
                                    onChange={(e) =>
                                      updateService(selectedService.id, (s) => ({
                                        ...s,
                                        subProducts: s.subProducts.map((x) =>
                                          x.id === sp.id
                                            ? { ...x, name: e.target.value }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                                    Spec (e.g. 350 GSM · Matte)
                                  </label>
                                  <input
                                    type="text"
                                    value={sp.spec}
                                    onChange={(e) =>
                                      updateService(selectedService.id, (s) => ({
                                        ...s,
                                        subProducts: s.subProducts.map((x) =>
                                          x.id === sp.id
                                            ? { ...x, spec: e.target.value }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                                  Description
                                </label>
                                <input
                                  type="text"
                                  value={sp.description}
                                  onChange={(e) =>
                                    updateService(selectedService.id, (s) => ({
                                      ...s,
                                      subProducts: s.subProducts.map((x) =>
                                        x.id === sp.id
                                          ? { ...x, description: e.target.value }
                                          : x
                                      ),
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                                />
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                                    Turnaround
                                  </label>
                                  <input
                                    type="text"
                                    value={sp.turnaround}
                                    onChange={(e) =>
                                      updateService(selectedService.id, (s) => ({
                                        ...s,
                                        subProducts: s.subProducts.map((x) =>
                                          x.id === sp.id
                                            ? { ...x, turnaround: e.target.value }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                                    Image Fit
                                  </label>
                                  <select
                                    value={sp.imageFit || 'cover'}
                                    onChange={(e) =>
                                      updateService(selectedService.id, (s) => ({
                                        ...s,
                                        subProducts: s.subProducts.map((x) =>
                                          x.id === sp.id
                                            ? {
                                                ...x,
                                                imageFit:
                                                  e.target.value === 'contain'
                                                    ? 'contain'
                                                    : 'cover',
                                              }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px] bg-white"
                                  >
                                    <option value="cover">Cover (Full crop)</option>
                                    <option value="contain">
                                      Contain (Show full image)
                                    </option>
                                  </select>
                                </div>
                              </div>

                              <ImageField
                                label="Product Image"
                                value={sp.image}
                                onChange={(url) =>
                                  updateService(selectedService.id, (s) => ({
                                    ...s,
                                    subProducts: s.subProducts.map((x) =>
                                      x.id === sp.id ? { ...x, image: url } : x
                                    ),
                                  }))
                                }
                                uploadImage={uploadImage}
                                onError={handleError}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS PAGE */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                      Products Page Cards ({draft.products.length})
                    </h2>
                    <p className="text-[13.5px] text-slate-600">
                      Shows on the <strong>Products</strong> page in the top
                      menu. Changes save automatically.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addCatalogProduct}
                    className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Product
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {draft.products.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-display font-bold text-[16px] text-[#0a2351]">
                          {prod.title || 'Untitled Product'}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              products: prev.products.filter(
                                (p) => p.id !== prod.id
                              ),
                            }))
                          }
                          className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={prod.title}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? { ...p, title: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Subtitle
                          </label>
                          <input
                            type="text"
                            value={prod.subtitle}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? { ...p, subtitle: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Specs
                          </label>
                          <input
                            type="text"
                            value={prod.specs}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? { ...p, specs: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Price (PKR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={prod.price ?? ''}
                            placeholder="e.g. 2800"
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? {
                                        ...p,
                                        price:
                                          val === '' ? undefined : Number(val),
                                      }
                                    : p
                                ),
                              }));
                            }}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px] tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Unit Label
                          </label>
                          <input
                            type="text"
                            value={prod.unitLabel ?? ''}
                            placeholder="e.g. per pack of 100"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? { ...p, unitLabel: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Category
                          </label>
                          <input
                            type="text"
                            value={prod.category ?? ''}
                            placeholder="e.g. Packaging"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? { ...p, category: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                        <div className="sm:col-span-3">
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Pack / Variant Options (comma separated)
                          </label>
                          <input
                            type="text"
                            value={(prod.variants || []).join(', ')}
                            placeholder="e.g. 100 Cards, 250 Cards, 500 Cards"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? {
                                        ...p,
                                        variants: e.target.value
                                          .split(',')
                                          .map((v) => v.trim())
                                          .filter(Boolean),
                                      }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                        <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-slate-700 pb-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prod.inStock !== false}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                products: prev.products.map((p) =>
                                  p.id === prod.id
                                    ? { ...p, inStock: e.target.checked }
                                    : p
                                ),
                              }))
                            }
                            className="w-4 h-4 rounded border-slate-300 text-[#0e5bd8]"
                          />
                          In Stock
                        </label>
                      </div>
                      <ImageField
                        label="Product Image"
                        value={prod.image}
                        onChange={(url) =>
                          updateDraft((prev) => ({
                            ...prev,
                            products: prev.products.map((p) =>
                              p.id === prod.id ? { ...p, image: url } : p
                            ),
                          }))
                        }
                        uploadImage={uploadImage}
                        onError={handleError}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                      Customer Orders ({orders.length})
                    </h2>
                    <p className="text-[13.5px] text-slate-600">
                      Orders placed from your online Products store appear here.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void fetchOrders()}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-[13.5px] px-3.5 py-2 rounded-lg cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${loadingOrders ? 'animate-spin' : ''}`}
                    />
                    Refresh
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                    <ShoppingBag className="w-9 h-9 text-slate-300 mx-auto" />
                    <p className="mt-3 font-semibold text-[#0a2351]">
                      No orders yet
                    </p>
                    <p className="mt-1 text-[13.5px] text-slate-500">
                      When customers order from the Products page, their order
                      details will show up here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display font-bold text-[16.5px] text-[#0a2351] tabular-nums">
                                {order.id}
                              </h3>
                              <span className="text-[12.5px] text-slate-500">
                                {new Date(order.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="mt-1 text-[14px] font-semibold text-slate-800">
                              {order.customerName} ·{' '}
                              <a
                                href={`tel:${order.phone}`}
                                className="text-[#0e5bd8] hover:underline tabular-nums"
                              >
                                {order.phone}
                              </a>
                            </p>
                            <p className="text-[13px] text-slate-600">
                              {order.address}, {order.city} ·{' '}
                              {order.paymentMethod === 'cod'
                                ? 'Cash on Delivery'
                                : 'Bank Transfer'}
                            </p>
                            {order.notes && (
                              <p className="mt-1 text-[12.5px] text-slate-500">
                                Note: {order.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                void handleUpdateOrderStatus(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              aria-label={`Order ${order.id} status`}
                              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-semibold text-[#0a2351]"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="printing">Printing</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => void handleDeleteOrder(order.id)}
                              title="Delete order"
                              className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="border-t border-slate-100 pt-3 space-y-1.5 text-[13.5px]">
                          {order.items.map((item, idx) => (
                            <div
                              key={`${order.id}-${idx}`}
                              className="flex items-center justify-between gap-3"
                            >
                              <span className="text-slate-700">
                                {item.title}
                                {item.variant ? ` (${item.variant})` : ''} ×{' '}
                                <span className="tabular-nums">
                                  {item.quantity}
                                </span>
                              </span>
                              <span className="font-semibold text-[#0a2351] tabular-nums">
                                {formatPkr(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 font-bold text-[#0a2351]">
                            <span>
                              Total (Delivery:{' '}
                              {order.deliveryFee === 0
                                ? 'Free'
                                : formatPkr(order.deliveryFee)}
                              )
                            </span>
                            <span className="text-[#0e5bd8] tabular-nums">
                              {formatPkr(order.total)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* GALLERY */}
            {activeTab === 'gallery' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                    Work Gallery ({draft.portfolio.length})
                  </h2>
                  <button
                    type="button"
                    onClick={addPortfolioItem}
                    className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Gallery Image
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {draft.portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-display font-bold text-[15.5px] text-[#0a2351]">
                          {item.title || 'Untitled Project'}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              portfolio: prev.portfolio.filter(
                                (p) => p.id !== item.id
                              ),
                            }))
                          }
                          className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                portfolio: prev.portfolio.map((p) =>
                                  p.id === item.id
                                    ? { ...p, title: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Category
                          </label>
                          <select
                            value={item.category}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                portfolio: prev.portfolio.map((p) =>
                                  p.id === item.id
                                    ? {
                                        ...p,
                                        category: e.target.value as Exclude<
                                          PortfolioCategory,
                                          'All'
                                        >,
                                      }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px] bg-white"
                          >
                            {PORTFOLIO_CAT_OPTIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                            Client / Subtitle
                          </label>
                          <input
                            type="text"
                            value={item.client}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                portfolio: prev.portfolio.map((p) =>
                                  p.id === item.id
                                    ? { ...p, client: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>
                      </div>
                      <ImageField
                        label="Gallery Image"
                        value={item.image}
                        onChange={(url) =>
                          updateDraft((prev) => ({
                            ...prev,
                            portfolio: prev.portfolio.map((p) =>
                              p.id === item.id ? { ...p, image: url } : p
                            ),
                          }))
                        }
                        uploadImage={uploadImage}
                        onError={handleError}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BLOG */}
            {activeTab === 'blog' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                    Blog Articles ({draft.blogPosts.length})
                  </h2>
                  <button
                    type="button"
                    onClick={addBlogPost}
                    className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Article
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.blogPosts.map((post) => (
                    <div
                      key={post.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-display font-bold text-[16px] text-[#0a2351]">
                          {post.title || 'Untitled Article'}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              blogPosts: prev.blogPosts.filter(
                                (p) => p.id !== post.id
                              ),
                            }))
                          }
                          className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={post.title}
                          placeholder="Title"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              blogPosts: prev.blogPosts.map((p) =>
                                p.id === post.id
                                  ? { ...p, title: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                        <input
                          type="text"
                          value={post.category}
                          placeholder="Category"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              blogPosts: prev.blogPosts.map((p) =>
                                p.id === post.id
                                  ? { ...p, category: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={post.date}
                          placeholder="Date"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              blogPosts: prev.blogPosts.map((p) =>
                                p.id === post.id
                                  ? { ...p, date: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                        <input
                          type="text"
                          value={post.readTime}
                          placeholder="Read time"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              blogPosts: prev.blogPosts.map((p) =>
                                p.id === post.id
                                  ? { ...p, readTime: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                        <input
                          type="text"
                          value={post.author}
                          placeholder="Author"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              blogPosts: prev.blogPosts.map((p) =>
                                p.id === post.id
                                  ? { ...p, author: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={post.excerpt}
                        placeholder="Short excerpt"
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            blogPosts: prev.blogPosts.map((p) =>
                              p.id === post.id
                                ? { ...p, excerpt: e.target.value }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                      />
                      <textarea
                        rows={4}
                        value={post.content.join('\n\n')}
                        placeholder="Article paragraphs (separate with blank line)"
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            blogPosts: prev.blogPosts.map((p) =>
                              p.id === post.id
                                ? {
                                    ...p,
                                    content: e.target.value.split(/\n\s*\n/),
                                  }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                      />
                      <ImageField
                        label="Cover Image"
                        value={post.image}
                        onChange={(url) =>
                          updateDraft((prev) => ({
                            ...prev,
                            blogPosts: prev.blogPosts.map((p) =>
                              p.id === post.id ? { ...p, image: url } : p
                            ),
                          }))
                        }
                        uploadImage={uploadImage}
                        onError={handleError}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REVIEWS */}
            {activeTab === 'reviews' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                      Customer Reviews ({draft.reviews.length})
                    </h2>
                    <p className="text-[13.5px] text-slate-600">
                      Customer-submitted reviews appear here automatically — only
                      Admin can remove them.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setRefreshingReviews(true);
                        await refreshContent();
                        setRefreshingReviews(false);
                      }}
                      className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-[13.5px] px-3.5 py-2 rounded-lg cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${
                          refreshingReviews ? 'animate-spin' : ''
                        }`}
                      />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={addReview}
                      className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Review
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {draft.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display font-bold text-[15.5px] text-[#0a2351]">
                            {rev.name || 'Customer'}
                          </h3>
                          {rev.meta === 'Customer Review' && (
                            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              Customer
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            deletedReviewIdsRef.current.add(rev.id);
                            updateDraft((prev) => ({
                              ...prev,
                              reviews: prev.reviews.filter((r) => r.id !== rev.id),
                            }));
                          }}
                          title="Remove review"
                          className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={rev.name}
                          placeholder="Name"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              reviews: prev.reviews.map((r) =>
                                r.id === rev.id
                                  ? {
                                      ...r,
                                      name: e.target.value,
                                      initials:
                                        e.target.value
                                          .trim()
                                          .split(/\s+/)
                                          .slice(0, 2)
                                          .map((w) => w[0]?.toUpperCase() || '')
                                          .join('') || 'C',
                                    }
                                  : r
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                        <input
                          type="text"
                          value={rev.meta}
                          placeholder="e.g. 2 reviews"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              reviews: prev.reviews.map((r) =>
                                r.id === rev.id
                                  ? { ...r, meta: e.target.value }
                                  : r
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                        <input
                          type="text"
                          value={rev.timeAgo}
                          placeholder="e.g. a week ago"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              reviews: prev.reviews.map((r) =>
                                r.id === rev.id
                                  ? { ...r, timeAgo: e.target.value }
                                  : r
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />
                        <select
                          value={rev.rating}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              reviews: prev.reviews.map((r) =>
                                r.id === rev.id
                                  ? { ...r, rating: Number(e.target.value) }
                                  : r
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px] bg-white"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} Stars
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={rev.text}
                        placeholder="Customer review text"
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            reviews: prev.reviews.map((r) =>
                              r.id === rev.id
                                ? { ...r, text: e.target.value }
                                : r
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CUSTOM SECTIONS */}
            {activeTab === 'sections' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-[24px] text-[#0a2351]">
                      Custom Website Sections ({draft.customSections.length})
                    </h2>
                    <p className="text-[13.5px] text-slate-600">
                      Add new promo blocks, banners, or announcements directly to
                      the Home page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addCustomSection}
                    className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-4 py-2 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Section
                  </button>
                </div>

                {draft.customSections.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                    <p className="font-display font-bold text-[17px] text-[#0a2351]">
                      No custom sections yet
                    </p>
                    <p className="text-[13.5px] text-slate-500 mt-1">
                      Click &quot;Add Section&quot; to create a new section with
                      title, text, image, and button on your website.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {draft.customSections.map((sec) => (
                      <div
                        key={sec.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <h3 className="font-display font-bold text-[16px] text-[#0a2351]">
                              {sec.title || 'Untitled Section'}
                            </h3>
                            <label className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-600 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={sec.enabled}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    customSections: prev.customSections.map((s) =>
                                      s.id === sec.id
                                        ? { ...s, enabled: e.target.checked }
                                        : s
                                    ),
                                  }))
                                }
                                className="accent-[#0e5bd8]"
                              />
                              Visible
                            </label>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((prev) => ({
                                ...prev,
                                customSections: prev.customSections.filter(
                                  (s) => s.id !== sec.id
                                ),
                              }))
                            }
                            className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={sec.title}
                            placeholder="Section Title"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                customSections: prev.customSections.map((s) =>
                                  s.id === sec.id
                                    ? { ...s, title: e.target.value }
                                    : s
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                          <input
                            type="text"
                            value={sec.subtitle}
                            placeholder="Subtitle"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                customSections: prev.customSections.map((s) =>
                                  s.id === sec.id
                                    ? { ...s, subtitle: e.target.value }
                                    : s
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                        </div>

                        <textarea
                          rows={3}
                          value={sec.body}
                          placeholder="Section body content..."
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              customSections: prev.customSections.map((s) =>
                                s.id === sec.id
                                  ? { ...s, body: e.target.value }
                                  : s
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={sec.buttonLabel || ''}
                            placeholder="Button text (optional)"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                customSections: prev.customSections.map((s) =>
                                  s.id === sec.id
                                    ? { ...s, buttonLabel: e.target.value }
                                    : s
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px]"
                          />
                          <select
                            value={sec.buttonTarget || 'contact'}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                customSections: prev.customSections.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        buttonTarget: e.target
                                          .value as PageRoute,
                                      }
                                    : s
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px] bg-white"
                          >
                            {ROUTE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                Link to: {opt.label}
                              </option>
                            ))}
                          </select>
                          <select
                            value={sec.theme}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                customSections: prev.customSections.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        theme: e.target
                                          .value as CustomSectionItem['theme'],
                                      }
                                    : s
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.5px] bg-white"
                          >
                            <option value="light">Theme: White</option>
                            <option value="tinted">Theme: Light Blue</option>
                            <option value="dark">Theme: Dark Navy</option>
                          </select>
                        </div>

                        <ImageField
                          label="Section Image (optional)"
                          value={sec.image || ''}
                          onChange={(url) =>
                            updateDraft((prev) => ({
                              ...prev,
                              customSections: prev.customSections.map((s) =>
                                s.id === sec.id ? { ...s, image: url } : s
                              ),
                            }))
                          }
                          uploadImage={uploadImage}
                          onError={handleError}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Back to site bottom helper */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => void handleClose()}
                disabled={saving}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-slate-600 hover:text-[#0a2351] disabled:opacity-60 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Website
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] disabled:opacity-60 text-white font-semibold text-[13.5px] px-5 py-2.5 rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save All Changes'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
