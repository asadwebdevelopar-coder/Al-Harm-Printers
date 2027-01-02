import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { GallerySection } from '../components/GallerySection';
import { WriteReviewModal } from '../components/WriteReviewModal';
import { formatPkr, useCart } from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';
import { getServicePrice } from '../data/servicePricing';
import { PageRoute, ServiceItem } from '../types';

interface HomePageProps {
  onNavigate: (page: PageRoute, serviceId?: string) => void;
  onOpenQuote: (subject?: string) => void;
}

const TRUST_ITEMS = [
  { icon: Award, line1: 'Top Quality', line2: 'Printing' },
  { icon: Truck, line1: 'Fast', line2: 'Fast Delivery' },
  { icon: Clock, line1: 'Affordable', line2: 'Prices' },
  { icon: ShieldCheck, line1: 'Customer', line2: 'Satisfaction' },
];

export function HomePage({ onNavigate, onOpenQuote }: HomePageProps) {
  const { content } = useSiteContent();
  const { addItem } = useCart();
  const [reviewIndex, setReviewIndex] = useState(0);
  const [writeReviewOpen, setWriteReviewOpen] = useState(false);
  const [addedServiceId, setAddedServiceId] = useState<string | null>(null);

  const handleAddHomeService = (service: ServiceItem) => {
    const { price, unitLabel } = getServicePrice(service);
    addItem(
      {
        id: `srv-cat-${service.id}`,
        title: service.title,
        subtitle: 'Printing Service',
        image: service.image,
        specs: service.description,
        price,
        unitLabel,
        inStock: true,
      },
      undefined,
      1,
      false
    );
    setAddedServiceId(service.id);
    window.setTimeout(() => {
      setAddedServiceId((curr) => (curr === service.id ? null : curr));
    }, 1500);
  };

  const hero = content.hero;
  const homeServices = content.services.filter((s) => s.showOnHome !== false);
  const reviews = content.reviews;
  const safeIndex = reviews.length > 0 ? reviewIndex % reviews.length : 0;
  const currentReview = reviews[safeIndex];
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length
        ).toFixed(1)
      : '5.0';
  const visibleCustomSections = content.customSections.filter((s) => s.enabled);

  const handlePrev = () => {
    if (reviews.length === 0) return;
    setReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    if (reviews.length === 0) return;
    setReviewIndex((prev) => (prev + 1) % reviews.length);
  };

  return (
    <div className="bg-white">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f8fbff] via-[#e8f2ff] to-[#cfe3ff]">
        {/* Right hero printer photo seamlessly blended edge-to-edge */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[56%] pointer-events-none">
          <img
            src={hero.image}
            alt="Large format printing machine producing vibrant color print"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center hero-mask"
          />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 min-h-[380px] md:min-h-[450px]">
          <div className="lg:col-span-6 py-12 lg:py-16 z-10">
            <h1 className="font-display font-extrabold text-[40px] sm:text-[50px] lg:text-[56px] leading-[1.06] tracking-tight text-[#0f172a]">
              {hero.titleLine1}
              <br />
              <span className="text-[#0e5bd8]">{hero.titleHighlight}</span>{' '}
              {hero.titleLine2}
            </h1>

            <p className="mt-5 text-[16px] sm:text-[18px] leading-relaxed text-[#1e293b] font-medium max-w-md">
              {hero.subtitleLine1}
              {hero.subtitleLine2 && (
                <>
                  <br />
                  {hero.subtitleLine2}
                </>
              )}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenQuote()}
                className="bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[15px] px-7 py-3 rounded-full cursor-pointer transition-colors duration-150 shadow-md shadow-blue-900/15"
              >
                Get Quote
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="border-2 border-[#0e5bd8] text-[#0e5bd8] hover:bg-[#0e5bd8] hover:text-white font-semibold text-[15px] px-7 py-2.5 rounded-full cursor-pointer transition-colors duration-150 bg-white/85"
              >
                Explore Services
              </button>
            </div>
          </div>

          {/* Mobile/Tablet Hero Image */}
          <div className="lg:hidden pb-6">
            <div className="rounded-2xl overflow-hidden shadow-md">
              <img
                src={hero.image}
                alt="Large format printing machine producing vibrant color print"
                referrerPolicy="no-referrer"
                className="w-full h-[240px] sm:h-[320px] object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_ITEMS.map(({ icon: Icon, line1, line2 }) => (
            <div
              key={line1 + line2}
              className="group flex items-center justify-start sm:justify-center gap-3.5 px-4 py-3 rounded-xl border border-transparent hover:border-blue-100 hover:bg-[#f3f7fe] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-default"
            >
              <span className="w-11 h-11 rounded-full bg-[#eef5ff] text-[#0e5bd8] group-hover:bg-[#0e5bd8] group-hover:text-white group-hover:scale-110 group-hover:shadow-md flex items-center justify-center shrink-0 transition-all duration-200">
                <Icon className="w-5.5 h-5.5" strokeWidth={2} />
              </span>
              <div className="leading-tight">
                <p className="font-display font-bold text-[15px] text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors duration-200">
                  {line1}
                </p>
                <p className="text-[13px] text-slate-600 group-hover:text-slate-700 transition-colors duration-200">
                  {line2}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* OUR SERVICES */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="sm:mx-auto text-left sm:text-center">
            <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
              Our Services
            </h2>
            <p className="mt-1 text-[15px] text-slate-600">
              We provide a wide range of printing services
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 inline-flex items-center gap-1.5 border border-[#0e5bd8] text-[#0e5bd8] hover:bg-[#0e5bd8] hover:text-white font-semibold text-[13.5px] px-4 py-2 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 self-start sm:self-auto"
          >
            View All Services
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {homeServices.map((service) => {
            const priceInfo = getServicePrice(service);
            const isAdded = addedServiceId === service.id;
            return (
              <article
                key={service.id}
                className="group flex flex-col bg-white rounded-xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('services', service.id)}
                  className="block aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer text-left"
                >
                  <img
                    src={service.image}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>
                <div className="p-3 sm:p-3.5 text-center flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => onNavigate('services', service.id)}
                      className="cursor-pointer"
                    >
                      <h3 className="font-display font-bold text-[15px] text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors">
                        {service.title}
                      </h3>
                    </button>
                    <p className="mt-0.5 text-[12px] font-semibold text-slate-500 tabular-nums">
                      From {formatPkr(priceInfo.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddHomeService(service)}
                    className={`w-full inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold py-2 px-3 rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Added
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* WHY CHOOSE AL HARM PRINTERS */}
      <section className="relative overflow-hidden bg-[#013571] text-white">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, #04204f 0%, #022a5f 38%, #013571 65%, #013571 100%)',
          }}
        />

        {/* Right flat-lay collage seamlessly blended edge-to-edge */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[56%] pointer-events-none">
          <img
            src={hero.whyChooseImage}
            alt="Assorted printed business cards, brochures, stickers, and hang tags"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center why-choose-mask"
          />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 min-h-[340px]">
          <div className="lg:col-span-5 py-12 lg:py-16 z-10">
            <h2 className="font-display font-bold text-[28px] sm:text-[34px] leading-tight tracking-tight text-white">
              {hero.whyChooseTitle}
            </h2>
            <ul className="mt-6 space-y-3.5">
              {content.whyChoosePoints.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 text-[16px] sm:text-[17px] font-medium text-white"
                >
                  <CheckCircle2 className="w-5.5 h-5.5 text-[#3b9bff] shrink-0 fill-white/10" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:hidden pb-8">
            <div className="rounded-2xl overflow-hidden shadow-lg">
              <img
                src={hero.whyChooseImage}
                alt="Assorted printed business cards, brochures, stickers, and hang tags"
                referrerPolicy="no-referrer"
                className="w-full h-[240px] sm:h-[300px] object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* OUR WORK GALLERY */}
      <GallerySection
        title="Our Work Gallery"
        subtitle="A glimpse of our best printing projects"
        limit={9}
        showViewAllButton
        onViewAll={() => onNavigate('portfolio')}
        onOpenQuote={onOpenQuote}
        tinted
      />

      {/* CUSTOM ADMIN-ADDED SECTIONS */}
      {visibleCustomSections.map((sec) => {
        const isDark = sec.theme === 'dark';
        const isTinted = sec.theme === 'tinted';
        const bgClass = isDark
          ? 'bg-[#06285c] text-white'
          : isTinted
          ? 'bg-[#f3f7fe] text-[#0f172a] border-y border-blue-100'
          : 'bg-white text-[#0f172a] border-y border-slate-100';
        const titleClass = isDark ? 'text-white' : 'text-[#0a2351]';
        const subClass = isDark ? 'text-blue-200' : 'text-[#0e5bd8]';
        const bodyClass = isDark ? 'text-blue-50/90' : 'text-slate-700';
        const hasImage = Boolean(sec.image);

        return (
          <section key={sec.id} className={bgClass}>
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
              <div
                className={
                  hasImage
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center'
                    : 'max-w-3xl mx-auto text-center'
                }
              >
                <div className={hasImage ? 'lg:col-span-6' : ''}>
                  {sec.subtitle && (
                    <p
                      className={`text-[13.5px] font-semibold uppercase tracking-wide ${subClass}`}
                    >
                      {sec.subtitle}
                    </p>
                  )}
                  <h2
                    className={`mt-1.5 font-display font-bold text-[28px] sm:text-[34px] leading-tight tracking-tight ${titleClass}`}
                  >
                    {sec.title}
                  </h2>
                  {sec.body && (
                    <p
                      className={`mt-3 text-[15.5px] leading-relaxed whitespace-pre-line ${bodyClass}`}
                    >
                      {sec.body}
                    </p>
                  )}
                  {sec.buttonLabel && (
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(sec.buttonTarget || 'contact')
                        }
                        className={`inline-flex items-center gap-2 font-semibold text-[14.5px] px-6 py-3 rounded-full cursor-pointer transition-colors ${
                          isDark
                            ? 'bg-white text-[#0a2351] hover:bg-blue-50'
                            : 'bg-[#0e5bd8] text-white hover:bg-[#0a4ab3]'
                        }`}
                      >
                        {sec.buttonLabel}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {hasImage && (
                  <div className="lg:col-span-6">
                    <div className="rounded-2xl overflow-hidden shadow-md border border-black/5 bg-slate-100">
                      <img
                        src={sec.image}
                        alt={sec.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-[260px] sm:h-[340px] object-cover object-center"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* CUSTOMER REVIEWS (HOME) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="text-center mb-8">
          <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
            Customer Reviews
          </h2>
          <p className="mt-1 text-[15px] text-slate-600">
            What Our Clients Say
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Rating Card */}
          <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#fff8e6] flex items-center justify-center">
                <Star className="w-6 h-6 text-[#f5a623] fill-[#f5a623]" />
              </span>
              <span className="font-display font-extrabold text-[40px] leading-none text-[#0f172a] tabular-nums">
                {avgRating}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-1">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star
                  key={idx}
                  className={`w-5 h-5 ${
                    idx < Math.round(Number(avgRating))
                      ? 'text-[#f5a623] fill-[#f5a623]'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="mt-2.5 text-[13.5px] font-semibold text-[#0e5bd8] hover:underline cursor-pointer tabular-nums"
            >
              {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
            </button>
            <button
              type="button"
              onClick={() => setWriteReviewOpen(true)}
              className="mt-4 inline-flex items-center justify-center bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13px] px-5 py-2 rounded-full cursor-pointer transition-colors shadow-sm"
            >
              Write a Review
            </button>
          </div>

          {/* Right Testimonial Slider Card */}
          <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
            {currentReview ? (
              <>
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-100 shrink-0 bg-[#eef5ff] flex items-center justify-center">
                  {currentReview.avatar ? (
                    <img
                      src={currentReview.avatar}
                      alt={currentReview.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-display font-bold text-[22px] text-[#0e5bd8]">
                      {currentReview.initials}
                    </span>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div className="mb-2 flex items-center justify-center sm:justify-start gap-0.5">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < (currentReview.rating || 5)
                            ? 'text-[#f5a623] fill-[#f5a623]'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#1e293b]">
                    {currentReview.text}
                  </p>
                  <p className="mt-2.5 font-display font-bold text-[15px] text-[#0a2351]">
                    {currentReview.name}
                  </p>
                </div>

                {reviews.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous review"
                      className="w-9 h-9 rounded-full border border-slate-200 text-[#0e5bd8] hover:bg-[#0e5bd8] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next review"
                      className="w-9 h-9 rounded-full border border-slate-200 text-[#0e5bd8] hover:bg-[#0e5bd8] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4.5 h-4.5" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 text-center py-6">
                <p className="text-[15px] text-slate-600">
                  No customer reviews yet. Be the first to share your experience!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <WriteReviewModal
        open={writeReviewOpen}
        onClose={() => setWriteReviewOpen(false)}
        onSubmitted={() => setReviewIndex(0)}
      />
    </div>
  );
}
