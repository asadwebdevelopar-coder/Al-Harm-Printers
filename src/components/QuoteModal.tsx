import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface QuoteModalProps {
  open: boolean;
  initialService?: string;
  initialDetails?: string;
  initialQuantity?: string;
  onClose: () => void;
}

export function QuoteModal({
  open,
  initialService,
  initialDetails,
  initialQuantity,
  onClose,
}: QuoteModalProps) {
  const { content } = useSiteContent();
  const brand = content.brand;
  const servicesList = content.services;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(
    initialService || servicesList[0]?.title || 'Flex Printing'
  );
  const [quantity, setQuantity] = useState(initialQuantity || '');
  const [details, setDetails] = useState(initialDetails || '');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setService(initialService || 'Flex Printing');
      setQuantity(initialQuantity || '');
      setDetails(initialDetails || '');
      setSubmitted(false);
      setError('');
    }
  }, [open, initialService, initialDetails, initialQuantity]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }
    setError('');
    try {
      const existing = JSON.parse(localStorage.getItem('alharm_quotes') || '[]');
      existing.unshift({
        name: name.trim(),
        phone: phone.trim(),
        service,
        quantity: quantity.trim(),
        details: details.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('alharm_quotes', JSON.stringify(existing.slice(0, 20)));
    } catch {
      // ignore storage quota errors
    }
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#06285c] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="quote-modal-title" className="font-display font-bold text-[22px]">
              Request a Quote
            </h2>
            <p className="text-[13.5px] text-blue-100 mt-0.5">
              Fast pricing from {brand.name} in Faisalabad
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-blue-100 hover:bg-white/15 hover:text-white cursor-pointer"
            aria-label="Close quote form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-6">
              <CheckCircle2 className="w-12 h-12 text-[#0e5bd8] mx-auto" />
              <h3 className="font-display font-bold text-[20px] text-[#0f172a] mt-3">
                Quote Request Received
              </h3>
              <p className="text-[14px] text-slate-600 mt-1.5 max-w-sm mx-auto">
                Thank you, {name}. Our team will contact you shortly on{' '}
                <span className="font-semibold text-[#0f172a] tabular-nums">{phone}</span>{' '}
                regarding <span className="font-semibold text-[#0f172a]">{service}</span>.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <a
                  href={brand.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#25d366] hover:bg-[#1fb858] text-white font-semibold text-[14px] px-5 py-2.5 rounded-full transition-colors"
                >
                  Chat on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold text-[14px] px-5 py-2.5 rounded-full cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-[13px] font-medium text-red-600 bg-red-50 border border-red-100 rounded-lg px-3.5 py-2">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="q-name" className="block text-[13px] font-semibold text-slate-700 mb-1">
                    Your Name
                  </label>
                  <input
                    id="q-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Asim Ali"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  />
                </div>
                <div>
                  <label htmlFor="q-phone" className="block text-[13px] font-semibold text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="q-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 3XX XXXXXXX"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="q-service" className="block text-[13px] font-semibold text-slate-700 mb-1">
                    Printing Service
                  </label>
                  <select
                    id="q-service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] bg-white focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  >
                    {initialService &&
                      !servicesList.some((s) => s.title === initialService) &&
                      initialService !== 'Labels & Tags' && (
                        <option value={initialService}>{initialService}</option>
                      )}
                    {servicesList.map((srv) => (
                      <option key={srv.id} value={srv.title}>
                        {srv.title}
                      </option>
                    ))}
                    <option value="Labels & Tags">Labels &amp; Tags</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="q-qty" className="block text-[13px] font-semibold text-slate-700 mb-1">
                    Quantity / Size
                  </label>
                  <input
                    id="q-qty"
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 500 pcs or 10×4 ft"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="q-details" className="block text-[13px] font-semibold text-slate-700 mb-1">
                  Project Details
                </label>
                <textarea
                  id="q-details"
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Paper type, colors, finishing, or delivery timeline..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14.5px] py-3 rounded-lg cursor-pointer transition-colors"
              >
                Submit Quote Request
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
