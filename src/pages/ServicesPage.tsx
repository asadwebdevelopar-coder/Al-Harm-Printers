import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Expand,
  MessageCircle,
  ShoppingBag,
  X,
} from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { formatPkr, useCart } from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';
import { getServicePrice, getSubProductPrice } from '../data/servicePricing';
import { ServiceItem, ServiceSubProduct } from '../types';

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
  const { content } = useSiteContent();
  const { addItem } = useCart();
  const brand = content.brand;
  const servicesList = content.services;
  const [previewProduct, setPreviewProduct] =
    useState<ServiceSubProduct | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const flashAdded = (id: string) => {
    setAddedId(id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === id ? null : curr));
    }, 1500);
  };

  const handleAddSubProduct = (
    serviceTitle: string,
    sub: ServiceSubProduct,
    openDrawer = false
  ) => {
    const { price, unitLabel } = getSubProductPrice(sub);
    addItem(
      {
        id: `srv-${sub.id}`,
        title: sub.name,
        subtitle: serviceTitle,
        image: sub.image,
        specs: sub.spec,
        price,
        unitLabel,
        inStock: true,
      },
      undefined,
      1,
      openDrawer
    );
    flashAdded(sub.id);
  };

  const handleAddService = (service: ServiceItem) => {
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
    flashAdded(service.id);
  };

  useEffect(() => {
    if (!previewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewProduct]);

  const selected = selectedServiceId
    ? servicesList.find((item) => item.id === selectedServiceId) || null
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
              {servicesList.map((srv) => {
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
              const priceInfo = getSubProductPrice(product);
              const isAdded = addedId === product.id;
              const waText = encodeURIComponent(
                `Assalam-o-Alaikum, I want to order ${product.name} (${selected.title}) — ${formatPkr(priceInfo.price)} ${priceInfo.unitLabel}.`
              );
              return (
                <article
                  key={product.id}
                  className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewProduct(product)}
                    aria-label={`View full preview of ${product.name}`}
                    className={`relative aspect-[4/3] w-full overflow-hidden cursor-zoom-in ${
                      product.imageFit === 'contain'
                        ? 'bg-[#f5f3ef] p-2'
                        : 'bg-slate-100'
                    }`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full group-hover:scale-105 transition-transform duration-300 ${
                        product.imageFit === 'contain'
                          ? 'object-contain rounded-lg'
                          : 'object-cover'
                      }`}
                    />
                    <span className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-4 h-4" />
                    </span>
                  </button>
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

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display font-bold text-[18px] text-[#0a2351] tabular-nums">
                        {formatPkr(priceInfo.price)}
                      </span>
                      <span className="text-[12px] text-slate-500">
                        {priceInfo.unitLabel}
                      </span>
                    </div>

                    <div className="mt-3.5 pt-3.5 border-t border-slate-100 space-y-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleAddSubProduct(selected.title, product, false)
                        }
                        className={`w-full inline-flex items-center justify-center gap-2 font-semibold text-[13.5px] py-2.5 px-4 rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                          isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-4 h-4" />
                            Added to Cart
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-4 h-4" />
                            Add to Cart
                          </>
                        )}
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenQuote(quoteLabel)}
                          className="border border-slate-300 hover:border-[#0e5bd8] hover:text-[#0e5bd8] text-[#0a2351] font-semibold text-[13px] py-2 px-3 rounded-full cursor-pointer transition-colors whitespace-nowrap"
                        >
                          Get Quote
                        </button>
                        <a
                          href={`${brand.whatsappHref}?text=${waText}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Order ${product.name} on WhatsApp`}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#25d366] hover:bg-[#1fb858] text-white font-semibold text-[13px] py-2 px-3 rounded-full transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Full-size preview modal for cards & designs */}
        {previewProduct && (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setPreviewProduct(null)}
            role="dialog"
            aria-modal="true"
            aria-label={previewProduct.name}
          >
            <div
              className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPreviewProduct(null)}
                aria-label="Close preview"
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="bg-[#f5f3ef] flex items-center justify-center max-h-[72vh] p-4">
                <img
                  src={previewProduct.image}
                  alt={previewProduct.name}
                  referrerPolicy="no-referrer"
                  className="max-h-[68vh] w-auto object-contain rounded-lg shadow-sm"
                />
              </div>
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                <div>
                  <h3 className="font-display font-bold text-[19px] text-[#0a2351]">
                    {previewProduct.name}
                  </h3>
                  <p className="mt-0.5 text-[13.5px] text-slate-600 tabular-nums">
                    {formatPkr(getSubProductPrice(previewProduct).price)}{' '}
                    {getSubProductPrice(previewProduct).unitLabel} ·{' '}
                    {previewProduct.turnaround}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const prod = previewProduct;
                      setPreviewProduct(null);
                      handleAddSubProduct(selected.title, prod, true);
                    }}
                    className="inline-flex items-center gap-1.5 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[13.5px] px-5 py-2.5 rounded-full cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const label = `${selected.title} — ${previewProduct.name}`;
                      setPreviewProduct(null);
                      onOpenQuote(label);
                    }}
                    className="border border-slate-300 hover:bg-slate-50 text-[#0a2351] font-semibold text-[13.5px] px-4 py-2.5 rounded-full cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Get Quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white">
      <PageBanner
        title="Our Services"
        subtitle="Premium Printing Solutions for Your Business & Events"
        image={content.hero.whyChooseImage}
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
          {servicesList.map((service) => {
            const priceInfo = getServicePrice(service);
            const isAdded = addedId === service.id;
            return (
              <article
                key={service.id}
                className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onSelectService(service.id)}
                  className="block relative aspect-[16/10] w-full overflow-hidden bg-slate-100 cursor-pointer text-left"
                >
                  <img
                    src={service.image}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-full bg-[#0e5bd8] text-white flex items-center justify-center shadow-md group-hover:bg-[#0a4ab3] transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </button>
                <div className="p-5 flex-1 flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectService(service.id)}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-display font-bold text-[20px] text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors">
                      {service.title}
                    </h3>
                  </button>
                  <p className="mt-1.5 text-[14.5px] text-slate-600 flex-1">
                    {service.description}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[13px]">
                    <span className="font-bold text-[#0a2351] tabular-nums">
                      From {formatPkr(priceInfo.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="font-semibold text-[#0e5bd8] inline-flex items-center gap-1 tabular-nums cursor-pointer hover:underline"
                    >
                      {service.subProducts.length} items
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddService(service)}
                    className={`mt-3.5 w-full inline-flex items-center justify-center gap-2 font-semibold text-[13.5px] py-2.5 px-4 rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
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
    </div>
  );
}
