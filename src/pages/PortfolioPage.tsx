import { useState } from 'react';
import { X } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { IMAGES, PORTFOLIO_ITEMS } from '../data/siteData';
import { PortfolioCategory, PortfolioItem } from '../types';

interface PortfolioPageProps {
  onOpenQuote: (subject?: string) => void;
}

const CATEGORIES: PortfolioCategory[] = [
  'All',
  'Flex Printing',
  'Business Cards',
  'Wedding Cards',
  'Others',
];

export function PortfolioPage({ onOpenQuote }: PortfolioPageProps) {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  const visibleItems =
    activeCategory === 'All'
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="bg-white">
      <PageBanner
        title="Our Portfolio"
        subtitle="Our Work Speaks for Us"
        image={IMAGES.printingPressShop}
        imageAlt="Al Harm Printers studio display and printing facility"
      />

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center">
          <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
            Our Work Gallery
          </h2>
          <p className="mt-1 text-[15px] text-slate-600">
            A glimpse of our best printing projects
          </p>

          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
            role="tablist"
            aria-label="Filter portfolio projects"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full text-[13.5px] font-semibold cursor-pointer transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0e5bd8] text-white shadow-sm'
                      : 'bg-white text-[#1e293b] border border-slate-200 hover:border-[#0e5bd8] hover:text-[#0e5bd8]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer bg-slate-100 text-left"
            >
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06183a]/80 via-[#06183a]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-4 text-white">
                <span className="font-display font-bold text-[16px] leading-snug">
                  {item.title}
                </span>
                <span className="text-[12.5px] text-blue-100 mt-0.5">
                  {item.category} · {item.client}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-slate-900">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close preview"
                className="absolute right-3 top-3 w-9 h-9 rounded-full bg-white/95 text-slate-900 flex items-center justify-center shadow cursor-pointer hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-[20px] text-[#0a2351]">
                  {lightboxItem.title}
                </h3>
                <p className="text-[13.5px] text-slate-600 mt-0.5">
                  {lightboxItem.category} · {lightboxItem.client}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const cat = lightboxItem.category === 'Others' ? 'Printing Press' : lightboxItem.category;
                  setLightboxItem(null);
                  onOpenQuote(cat);
                }}
                className="bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14px] px-5 py-2.5 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                Order Similar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
