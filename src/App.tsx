import { useEffect, useState } from 'react';
import { CtaBand, Footer, Header } from './components/Layout';
import { QuoteModal } from './components/QuoteModal';
import { AboutPage } from './pages/AboutPage';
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
  'about',
  'reviews',
  'contact',
];

function getInitialPage(): PageRoute {
  const hash = window.location.hash.replace('#', '').toLowerCase() as PageRoute;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>(getInitialPage);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteService, setQuoteService] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPage());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (page: PageRoute) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page === 'home' ? '' : page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuote = (subject?: string) => {
    setQuoteService(subject);
    setQuoteOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0f172a]">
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
          <ServicesPage onOpenQuote={handleOpenQuote} />
        )}
        {activePage === 'products' && (
          <ProductsPage onOpenQuote={handleOpenQuote} />
        )}
        {activePage === 'portfolio' && (
          <PortfolioPage onOpenQuote={handleOpenQuote} />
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
