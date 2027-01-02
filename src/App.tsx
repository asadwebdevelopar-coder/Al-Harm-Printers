import { useEffect, useState } from 'react';
import { AdminAccessIntro } from './components/AdminAccessIntro';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { CtaBand, Footer, Header } from './components/Layout';
import { LogoIntro } from './components/LogoIntro';
import { QuoteModal } from './components/QuoteModal';
import { CartProvider } from './context/CartContext';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { CustomPrintingPage } from './pages/CustomPrintingPage';
import { HomePage } from './pages/HomePage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ServicesPage } from './pages/ServicesPage';
import { BlogPost, PageRoute, ServiceItem } from './types';

const VALID_PAGES: PageRoute[] = [
  'home',
  'services',
  'products',
  'custom-printing',
  'portfolio',
  'blog',
  'about',
  'reviews',
  'contact',
];

function parseHash(
  services: ServiceItem[],
  blogPosts: BlogPost[]
): {
  page: PageRoute;
  serviceId: string | null;
  postId: string | null;
} {
  const raw = window.location.hash.replace('#', '');
  const lower = raw.toLowerCase();
  const [segment, ...rest] = lower.split('/');
  const sub = raw.split('/').slice(1).join('/');
  const page = VALID_PAGES.includes(segment as PageRoute)
    ? (segment as PageRoute)
    : 'home';
  const serviceId =
    page === 'services' &&
    sub &&
    services.some((s) => s.id.toLowerCase() === rest.join('/'))
      ? services.find((s) => s.id.toLowerCase() === rest.join('/'))?.id || null
      : null;
  const postId =
    page === 'blog' &&
    sub &&
    blogPosts.some((p) => p.id.toLowerCase() === rest.join('/'))
      ? blogPosts.find((p) => p.id.toLowerCase() === rest.join('/'))?.id || null
      : null;
  return { page, serviceId, postId };
}

function AppShell() {
  const { content, isAuthenticated } = useSiteContent();
  const initial = parseHash(content.services, content.blogPosts);

  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [activePage, setActivePage] = useState<PageRoute>(initial.page);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    initial.serviceId
  );
  const [selectedPostId, setSelectedPostId] = useState<string | null>(
    initial.postId
  );
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteService, setQuoteService] = useState<string | undefined>(undefined);
  const [quoteDetails, setQuoteDetails] = useState<string | undefined>(undefined);
  const [quoteQuantity, setQuoteQuantity] = useState<string | undefined>(undefined);
  const [adminIntroOpen, setAdminIntroOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(content.services, content.blogPosts);
      setActivePage(next.page);
      setSelectedServiceId(next.serviceId);
      setSelectedPostId(next.postId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [content.services, content.blogPosts]);

  // Re-check hash once dynamic content finishes loading
  useEffect(() => {
    const next = parseHash(content.services, content.blogPosts);
    if (next.page === 'services' && next.serviceId && !selectedServiceId) {
      setSelectedServiceId(next.serviceId);
    }
    if (next.page === 'blog' && next.postId && !selectedPostId) {
      setSelectedPostId(next.postId);
    }
  }, [content.services, content.blogPosts, selectedServiceId, selectedPostId]);

  const handleNavigate = (page: PageRoute, serviceId?: string) => {
    const nextServiceId = page === 'services' ? serviceId || null : null;
    setActivePage(page);
    setSelectedServiceId(nextServiceId);
    setSelectedPostId(null);

    const targetHash =
      page === 'home'
        ? ''
        : nextServiceId
        ? `#services/${nextServiceId}`
        : `#${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectService = (serviceId: string | null) => {
    setActivePage('services');
    setSelectedServiceId(serviceId);
    setSelectedPostId(null);
    const targetHash = serviceId ? `#services/${serviceId}` : '#services';
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPost = (postId: string | null) => {
    setActivePage('blog');
    setSelectedPostId(postId);
    setSelectedServiceId(null);
    const targetHash = postId ? `#blog/${postId}` : '#blog';
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuote = (
    subject?: string,
    details?: string,
    quantity?: string
  ) => {
    setQuoteService(subject);
    setQuoteDetails(details);
    setQuoteQuantity(quantity);
    setQuoteOpen(true);
  };

  const handleOpenAdmin = () => {
    if (isAuthenticated) {
      setAdminPanelOpen(true);
    } else {
      setAdminIntroOpen(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0f172a]">
      {showIntro && <LogoIntro onFinish={() => setShowIntro(false)} />}
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenQuote={handleOpenQuote}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage onNavigate={handleNavigate} onOpenQuote={handleOpenQuote} />
        )}
        {activePage === 'services' && (
          <ServicesPage
            selectedServiceId={selectedServiceId}
            onSelectService={handleSelectService}
            onOpenQuote={handleOpenQuote}
          />
        )}
        {activePage === 'products' && (
          <ProductsPage onOpenQuote={handleOpenQuote} />
        )}
        {activePage === 'custom-printing' && (
          <CustomPrintingPage onOpenQuote={handleOpenQuote} />
        )}
        {activePage === 'portfolio' && (
          <PortfolioPage onOpenQuote={handleOpenQuote} />
        )}
        {activePage === 'blog' && (
          <BlogPage
            selectedPostId={selectedPostId}
            onSelectPost={handleSelectPost}
            onOpenQuote={handleOpenQuote}
          />
        )}
        {activePage === 'about' && <AboutPage />}
        {activePage === 'reviews' && <ReviewsPage />}
        {activePage === 'contact' && <ContactPage />}
      </main>

      {activePage !== 'contact' && <CtaBand onNavigate={handleNavigate} />}
      <Footer onNavigate={handleNavigate} onOpenAdmin={handleOpenAdmin} />

      <QuoteModal
        open={quoteOpen}
        initialService={quoteService}
        initialDetails={quoteDetails}
        initialQuantity={quoteQuantity}
        onClose={() => setQuoteOpen(false)}
      />

      <CartDrawer />

      {adminIntroOpen && (
        <AdminAccessIntro
          onFinish={() => {
            setAdminIntroOpen(false);
            setAdminLoginOpen(true);
          }}
        />
      )}

      <AdminLoginModal
        open={adminLoginOpen}
        onClose={() => setAdminLoginOpen(false)}
        onSuccess={() => {
          setAdminLoginOpen(false);
          setAdminPanelOpen(true);
        }}
      />

      {adminPanelOpen && isAuthenticated && (
        <AdminPanel onClose={() => setAdminPanelOpen(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <SiteContentProvider>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </SiteContentProvider>
  );
}
