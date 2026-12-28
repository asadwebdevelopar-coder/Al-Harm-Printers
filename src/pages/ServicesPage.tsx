import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, X } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { IMAGES, SERVICES_LIST } from '../data/siteData';
import { ServiceItem } from '../types';

interface ServicesPageProps {
  onOpenQuote: (subject?: string) => void;
}

export function ServicesPage({ onOpenQuote }: ServicesPageProps) {
  const [selected, setSelected] = useState<ServiceItem | null>(null);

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
              onClick={() => setSelected(service)}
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
              </div>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 bg-slate-100">
              <img
                src={selected.image}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close service details"
                className="absolute right-3 top-3 w-8 h-8 rounded-full bg-white/90 text-slate-800 hover:bg-white flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="p-6">
              <h3 className="font-display font-bold text-[24px] text-[#0a2351]">
                {selected.title}
              </h3>
              <p className="mt-1 text-[15px] text-slate-600">{selected.description}</p>

              <ul className="mt-4 space-y-2">
                {selected.details.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-[14px] text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#0e5bd8] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-slate-600">
                <Clock className="w-4 h-4 text-[#0e5bd8]" />
                Typical turnaround: {selected.turnaround}
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2.5 rounded-full border border-slate-300 text-slate-700 text-[14px] font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = selected.title;
                    setSelected(null);
                    onOpenQuote(title);
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white text-[14px] font-semibold cursor-pointer transition-colors"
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
