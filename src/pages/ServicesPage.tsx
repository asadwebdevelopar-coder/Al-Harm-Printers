import { ArrowLeft, ArrowRight, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { BRAND, IMAGES, SERVICES_LIST } from '../data/siteData';

interface ServicesPageProps {
  selectedServiceId?: string | null;
  onSelectService: (serviceId: string | null) => void;
  onOpenQuote: (subject?: string) => void;
}

export function ServicesPage({
  selectedServiceId,
  onSelectService,
  onOpenQuote,
}: ServicesPageProps) {
  const selected = selectedServiceId
    ? SERVICES_LIST.find((item) => item.id === selectedServiceId) || null
    : null;

  if (selected) {
    return (
      <div className="bg-white">
        <PageBanner
          title={selected.title}
          subtitle={selected.description}
          image={selected.image}
          imageAlt={selected.title}
        />

        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Top bar: Back button + quick category switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <button
              type="button"
              onClick={() => onSelectService(null)}
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0e5bd8] hover:text-[#0a4ab3] cursor-pointer self-start whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Services
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {SERVICES_LIST.map((srv) => {
                const isActive = srv.id === selected.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onSelectService(srv.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#0e5bd8] text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0e5bd8] hover:text-[#0e5bd8]'
                    }`}
                  >
                    {srv.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Service summary highlights */}
          <div className="mt-7 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#f3f7fe] border border-blue-100 rounded-2xl p-5 sm:p-6">
            <div>
              <h2 className="font-display font-bold text-[24px] sm:text-[26px] text-[#0a2351]">
                {selected.title} Products
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-slate-700">
                {selected.details.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0e5bd8] shrink-0" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#0a2351] whitespace-nowrap shrink-0">
              <Clock className="w-4 h-4 text-[#0e5bd8]" />
              {selected.turnaround}
            </div>
          </div>

          {/* Products grid inside selected service */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {selected.subProducts.map((product) => {
              const quoteLabel = `${selected.title} — ${product.name}`;
              const waText = encodeURIComponent(
                `Assalam-o-Alaikum, I want to get a quote for ${product.name} (${selected.title}).`
              );
              return (
                <article
                  key={product.id}
                  className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display font-bold text-[19px] text-[#0a2351]">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600 flex-1">
                      {product.description}
                    </p>
                    <p className="mt-3 text-[12.5px] font-medium text-slate-500">
                      {product.spec} · {product.turnaround}
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenQuote(quoteLabel)}
                        className="flex-1 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] py-2.5 px-4 rounded-full cursor-pointer transition-colors whitespace-nowrap"
                      >
                        Get Quote
                      </button>
                      <a
                        href={`${BRAND.whatsappHref}?text=${waText}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Order ${product.name} on WhatsApp`}
                        className="inline-flex items-center justify-center gap-1.5 bg-[#25d366] hover:bg-[#1fb858] text-white font-semibold text-[13.5px] py-2.5 px-4 rounded-full transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <PageBanner
        title="Our Services"
        subtitle="Premium Printing Solutions for Your Business & Events"
        image={IMAGES.brochuresCollage}
        imageAlt="Color brochures, stickers, and printing samples"
      />

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center mb-10">
          <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
            Our Printing Services
          </h2>
          <p className="mt-1.5 text-[15px] text-slate-600">
            From business cards to large format printing, we offer everything you need.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES_LIST.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => onSelectService(service.id)}
              className="group text-left bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                <img
                  src={service.image}
                  alt={service.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-full bg-[#0e5bd8] text-white flex items-center justify-center shadow-md group-hover:bg-[#0a4ab3] transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
              <div className="p-5 flex-1">
                <h3 className="font-display font-bold text-[20px] text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors">
                  {service.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] text-slate-600">
                  {service.description}
                </p>
                <p className="mt-2.5 text-[13px] font-semibold text-[#0e5bd8] inline-flex items-center gap-1 tabular-nums">
                  {service.subProducts.length} products available
                  <ArrowRight className="w-3.5 h-3.5" />
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
