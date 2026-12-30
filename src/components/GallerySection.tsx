import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { PortfolioCategory } from '../types';

interface GallerySectionProps {
  title?: string;
  subtitle?: string;
  limit?: number;
  showViewAllButton?: boolean;
  onViewAll?: () => void;
  onOpenQuote: (subject?: string) => void;
  tinted?: boolean;
}

const CATEGORIES: PortfolioCategory[] = [
  'All',
  'Flex Printing',
  'Business Cards',
  'Wedding Cards',
  'Others',
];

export function GallerySection({
  title = 'Our Work Gallery',
  subtitle = 'A glimpse of our best printing projects',
  limit,
  showViewAllButton = false,
  onViewAll,
  onOpenQuote,
  tinted = false,
}: GallerySectionProps) {
  const { content } = useSiteContent();
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems =
    activeCategory === 'All'
      ? content.portfolio
      : content.portfolio.filter((item) => item.category === activeCategory);

  const visibleItems =
    activeCategory === 'All' && limit
      ? filteredItems.slice(0, limit)
      : filteredItems;

  const activeItem =
    lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, visibleItems.length]);

  const handleCategoryChange = (category: PortfolioCategory) => {
    setActiveCategory(category);
    setLightboxIndex(null);
  };

  return (
    <section
      className={tinted ? 'bg-[#f8fbff] border-b border-slate-100' : 'bg-white'}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="sm:mx-auto text-left sm:text-center">
            <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
              {title}
            </h2>
            <p className="mt-1 text-[15px] text-slate-600">{subtitle}</p>
          </div>
          {showViewAllButton && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 inline-flex items-center gap-1.5 border border-[#0e5bd8] text-[#0e5bd8] hover:bg-[#0e5bd8] hover:text-white font-semibold text-[13.5px] px-4 py-2 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 self-start sm:self-auto bg-white"
            >
              View Full Gallery
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div
          className="mt-6 flex flex-wrap items-center justify-start sm:justify-center gap-2.5"
          role="tablist"
          aria-label="Filter gallery projects"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(category)}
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

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer bg-slate-100 text-left"
            >
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06183a]/85 via-[#06183a]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-4 text-white">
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
      </div>

      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-slate-950">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[62vh] object-contain mx-auto"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visibleItems.length) %
                          visibleItems.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % visibleItems.length)
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close preview"
                className="absolute right-3 top-3 w-9 h-9 rounded-full bg-white/95 text-slate-900 flex items-center justify-center shadow cursor-pointer hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="absolute left-3 bottom-3 bg-slate-900/75 text-white text-[12px] font-semibold px-2.5 py-1 rounded-full tabular-nums">
                {lightboxIndex + 1} / {visibleItems.length}
              </span>
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-[20px] text-[#0a2351]">
                  {activeItem.title}
                </h3>
                <p className="text-[13.5px] text-slate-600 mt-0.5">
                  {activeItem.category} · {activeItem.client}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const subject =
                    activeItem.category === 'Others'
                      ? activeItem.title
                      : activeItem.category;
                  setLightboxIndex(null);
                  onOpenQuote(subject);
                }}
                className="bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14px] px-5 py-2.5 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                Order Similar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
