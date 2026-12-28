import { useEffect, useState } from 'react';
import { CtaBand, Footer, Header } from './components/Layout';
import { LogoIntro } from './components/LogoIntro';
import { QuoteModal } from './components/QuoteModal';
import { BLOG_POSTS, SERVICES_LIST } from './data/siteData';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ServicesPage } from './pages/ServicesPage';
import { PageRoute } from './types';

const VALID_PAGES: PageRoute[] = [
  'home',
  'services',
  'products',
  'portfolio',
  'blog',
  'about',
  'reviews',
  'contact',
];

function parseHash(): {
  page: PageRoute;
  serviceId: string | null;
  postId: string | null;
} {
  const raw = window.location.hash.replace('#', '').toLowerCase();
  const [segment, sub] = raw.split('/');
  const page = VALID_PAGES.includes(segment as PageRoute)
    ? (segment as PageRoute)
    : 'home';
  const serviceId =
    page === 'services' && sub && SERVICES_LIST.some((s) => s.id === sub)
      ? sub
      : null;
  const postId =
    page === 'blog' && sub && BLOG_POSTS.some((p) => p.id === sub) ? sub : null;
  return { page, serviceId, postId };
}

export default function App() {
  const initial = parseHash();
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

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setActivePage(next.page);
      setSelectedServiceId(next.serviceId);
      setSelectedPostId(next.postId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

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

  const handleOpenQuote = (subject?: string) => {
    setQuoteService(subject);
    setQuoteOpen(true);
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
      <Footer onNavigate={handleNavigate} />

      <QuoteModal
        open={quoteOpen}
        initialService={quoteService}
        onClose={() => setQuoteOpen(false)}
      />
    </div>
  );
}
