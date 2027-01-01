import { useMemo, useState } from 'react';
import { ArrowRight, Check, MessageCircle, Package } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { useSiteContent } from '../context/SiteContentContext';

interface CustomPrintingPageProps {
  onOpenQuote: (subject?: string, details?: string, quantity?: string) => void;
}

type CustomCategory =
  | 'All'
  | 'Packaging'
  | 'Apparel & Bags'
  | 'Mugs & Gifts'
  | 'Stationery';

interface CustomOffering {
  id: string;
  title: string;
  category: Exclude<CustomCategory, 'All'>;
  image: string;
  imageAlt: string;
  minOrder: string;
  turnaround: string;
  finishes: string;
  description: string;
  featured?: boolean;
}

const CATEGORIES: CustomCategory[] = [
  'All',
  'Packaging',
  'Apparel & Bags',
  'Mugs & Gifts',
  'Stationery',
];

const CUSTOM_OFFERINGS: CustomOffering[] = [
  {
    id: 'custom-packaging-boxes',
    title: 'Custom Packaging & Rigid Boxes',
    category: 'Packaging',
    image: '/src/assets/images/custom_packaging_boxes_1798806593315.jpg',
    imageAlt:
      'Custom kraft mailer boxes, matte white cartons, magnetic rigid gift box, and branded paper bags',
    minOrder: 'Min. 50 pcs',
    turnaround: '5–7 days',
    finishes: 'Embossed · Foil · Matte Lamination',
    description:
      'Tailor-made mailer boxes, magnetic rigid gift boxes, retail cartons, and shopping bags die-cut to your exact product dimensions with crisp logo printing.',
    featured: true,
  },
  {
    id: 'custom-apparel-totes',
    title: 'T-Shirts, Caps & Canvas Tote Bags',
    category: 'Apparel & Bags',
    image: '/src/assets/images/custom_apparel_totes_1798806590392.jpg',
    imageAlt:
      'Folded screen-printed cotton t-shirts, natural canvas tote bag, and embroidered navy cap',
    minOrder: 'Min. 25 pcs',
    turnaround: '4–6 days',
    finishes: 'Screen Print · DTF · Embroidery',
    description:
      'Staff uniforms, event shirts, embroidered caps, and reusable canvas totes with wash-durable inks for brands, cafes, schools, and exhibitions.',
  },
  {
    id: 'custom-mugs-bottles',
    title: 'Custom Mugs, Bottles & Keychains',
    category: 'Mugs & Gifts',
    image: '/src/assets/images/custom_mugs_merch_1798806590916.jpg',
    imageAlt:
      'Custom printed white and navy ceramic mugs, stainless steel bottle, and acrylic keychains',
    minOrder: 'Min. 12 pcs',
    turnaround: '2–4 days',
    finishes: 'Sublimation · Laser Engraving · UV Print',
    description:
      'Branded ceramic coffee mugs, matte insulated steel bottles, and custom acrylic keychains crafted for giveaways, welcome kits, and personalized gifts.',
  },
  {
    id: 'corporate-gift-sets',
    title: 'Corporate Gift Sets & Engraved Pens',
    category: 'Mugs & Gifts',
    image: '/src/assets/images/printed_pens_giftbox_1798546695770.jpg',
    imageAlt: 'Executive engraved pen inside a presentation gift box',
    minOrder: 'Min. 20 sets',
    turnaround: '3–5 days',
    finishes: 'Laser Engraved · Hard Gift Box · Sleeve',
    description:
      'Coordinated executive gift boxes combining engraved metal pens, custom sleeves, and branded stationery ideal for client appreciation and seminars.',
  },
  {
    id: 'die-cut-labels',
    title: 'Die-Cut Stickers & Brand Labels',
    category: 'Packaging',
    image: '/src/assets/images/card_stickers.jpg',
    imageAlt: 'Assorted custom die-cut waterproof vinyl stickers and labels',
    minOrder: 'Min. 100 pcs',
    turnaround: '2–3 days',
    finishes: 'Clear / Matte Vinyl · Kiss-Cut · Waterproof',
    description:
      'Custom-shaped vinyl decals, bottle wrap labels, tamper seals, and hang tags matched to your packaging palette and adhesive surface.',
  },
  {
    id: 'branded-notebooks',
    title: 'Branded Notebooks & Office Diaries',
    category: 'Stationery',
    image: '/src/assets/images/school_copies_registers_1798546696082.jpg',
    imageAlt: 'Custom hardcover notebooks and school registers with printed covers',
    minOrder: 'Min. 50 pcs',
    turnaround: '5–8 days',
    finishes: 'Hardcover · Spiral / Sewn · Custom Cover',
    description:
      'Custom-cover diaries, ruled notebooks, meeting pads, and academic registers produced with bright smooth paper and durable binding.',
  },
];

const ITEM_OPTIONS = [
  'Custom Packaging & Rigid Boxes',
  'T-Shirts, Caps & Canvas Tote Bags',
  'Custom Mugs, Bottles & Keychains',
  'Corporate Gift Sets & Engraved Pens',
  'Die-Cut Stickers & Brand Labels',
  'Branded Notebooks & Office Diaries',
  'Other Custom Print Job',
];

const QUANTITY_OPTIONS = [
  '25–50 pcs',
  '50–100 pcs',
  '100–500 pcs',
  '500–1,000 pcs',
  '1,000+ pcs',
];

const FINISH_OPTIONS = [
  'Full-Color Digital Print',
  'Screen Printing',
  'Gold / Silver Foil Stamping',
  'Matte / Velvet Lamination',
  'Laser Engraving',
  'Sublimation / UV Print',
];

const PROCESS_STEPS = [
  {
    number: '01.',
    title: 'Share Your Spec',
    body: 'Choose your item, size, material, and quantity above or send us a quick message with your reference photo.',
  },
  {
    number: '02.',
    title: 'Artwork & Digital Proof',
    body: 'Send a print-ready file or let our team lay out your logo. We share a digital proof for approval before press setup.',
  },
  {
    number: '03.',
    title: 'Precision Production',
    body: 'Color-checked printing, cutting, foiling, or engraving done cleanly in our Aminpur Bazar pressroom.',
  },
  {
    number: '04.',
    title: 'Pickup or Delivery',
    body: 'Inspect and collect your order near Clock Tower, Faisalabad, or arrange safe local and nationwide dispatch.',
  },
];

function OfferingImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 text-slate-400 px-4 text-center">
        <Package className="w-8 h-8 text-[#0e5bd8]/60" />
        <span className="mt-2 text-[12.5px] font-medium text-slate-500">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
    />
  );
}

export function CustomPrintingPage({ onOpenQuote }: CustomPrintingPageProps) {
  const { content } = useSiteContent();
  const brand = content.brand;

  const [activeCategory, setActiveCategory] = useState<CustomCategory>('All');
  const [selectedItem, setSelectedItem] = useState<string>(ITEM_OPTIONS[0]);
  const [quantity, setQuantity] = useState<string>(QUANTITY_OPTIONS[2]);
  const [finish, setFinish] = useState<string>(FINISH_OPTIONS[0]);
  const [dimensions, setDimensions] = useState<string>('');
  const [artworkReady, setArtworkReady] = useState<'ready' | 'need-design'>(
    'ready'
  );
  const [notes, setNotes] = useState<string>('');

  const filteredOfferings = useMemo(() => {
    if (activeCategory === 'All') return CUSTOM_OFFERINGS;
    return CUSTOM_OFFERINGS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const builtSummary = useMemo(() => {
    const parts = [
      `Item: ${selectedItem}`,
      `Quantity: ${quantity}`,
      `Finish: ${finish}`,
      `Artwork: ${
        artworkReady === 'ready'
          ? 'Print-ready file available'
          : 'Need design assistance'
      }`,
    ];
    if (dimensions.trim()) parts.push(`Size / Specs: ${dimensions.trim()}`);
    if (notes.trim()) parts.push(`Notes: ${notes.trim()}`);
    return parts.join('\n');
  }, [selectedItem, quantity, finish, artworkReady, dimensions, notes]);

  const whatsappUrl = useMemo(() => {
    const base = brand.whatsappHref.replace(/\?.*$/, '');
    const message = `Assalam-o-Alaikum ${brand.name}, I would like a custom printing quote:\n\n${builtSummary}`;
    return `${base}?text=${encodeURIComponent(message)}`;
  }, [brand.whatsappHref, brand.name, builtSummary]);

  const handleConfigureOffering = (offering: CustomOffering) => {
    setSelectedItem(offering.title);
    const builderEl = document.getElementById('custom-order-builder');
    if (builderEl) {
      builderEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-white">
      <PageBanner
        title="Custom Printing"
        subtitle="Bespoke packaging, merchandise, apparel, and print runs built to your exact specifications"
        image="/src/assets/images/custom_printing_hero_1798806589956.jpg"
        imageAlt="Custom printed rigid gift boxes, ceramic mugs, canvas tote bags, notebooks, and branded pens"
      />

      {/* Offerings Grid with Interactive Filter */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <h2 className="font-display font-bold text-[28px] sm:text-[34px] text-[#0a2351] tracking-tight leading-tight text-balance">
              Made-to-Order Printing Services
            </h2>
            <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">
              Every project is produced to your chosen size, paper or fabric
              weight, color match, and finishing. Pick a category below to get
              started.
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Filter custom printing categories"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-[13px] font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                    active
                      ? 'bg-white text-[#0a2351] shadow-xs'
                      : 'text-slate-600 hover:text-[#0a2351]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOfferings.map((item) => {
            const isFeatured = activeCategory === 'All' && item.featured;
            return (
              <article
                key={item.id}
                className={`group flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden transition-colors duration-150 hover:border-[#0e5bd8]/40 ${
                  isFeatured ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div
                  className={`w-full overflow-hidden bg-slate-100 ${
                    isFeatured
                      ? 'aspect-[16/9] lg:aspect-[16/8]'
                      : 'aspect-[4/3]'
                  }`}
                >
                  <OfferingImage src={item.image} alt={item.imageAlt} />
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-slate-500 font-medium tabular-nums">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.minOrder}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.turnaround}</span>
                  </div>

                  <h3 className="mt-2 font-display font-bold text-[20px] sm:text-[22px] text-[#0a2351] leading-snug">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed flex-1">
                    {item.description}
                  </p>

                  <p className="mt-3 text-[13px] text-slate-500 font-medium">
                    {item.finishes}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleConfigureOffering(item)}
                      className="text-[13.5px] font-semibold text-slate-700 hover:text-[#0e5bd8] cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    >
                      Configure Spec
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenQuote(item.title)}
                      className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0e5bd8] hover:text-[#0a4ab3] cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    >
                      Request Quote
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Custom Order Builder */}
      <section
        id="custom-order-builder"
        className="bg-[#f4f7fc] border-y border-slate-200/80 scroll-mt-20"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display font-bold text-[28px] sm:text-[34px] text-[#0a2351] tracking-tight leading-tight text-balance">
              Build Your Custom Print Brief
            </h2>
            <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">
              Select your specifications below and send the summary straight to
              our quote desk or WhatsApp for fast pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left: Clean specification form */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cp-item"
                    className="block text-[13px] font-semibold text-[#0a2351] mb-1.5"
                  >
                    Product / Item Type
                  </label>
                  <select
                    id="cp-item"
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] text-[#0f172a] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  >
                    {ITEM_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cp-finish"
                    className="block text-[13px] font-semibold text-[#0a2351] mb-1.5"
                  >
                    Print Method / Finish
                  </label>
                  <select
                    id="cp-finish"
                    value={finish}
                    onChange={(e) => setFinish(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] text-[#0f172a] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  >
                    {FINISH_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-[13px] font-semibold text-[#0a2351] mb-2">
                  Estimated Quantity
                </span>
                <div className="flex flex-wrap gap-2">
                  {QUANTITY_OPTIONS.map((qty) => {
                    const active = quantity === qty;
                    return (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setQuantity(qty)}
                        className={`px-3.5 py-2 rounded-lg text-[13.5px] font-semibold tabular-nums whitespace-nowrap shrink-0 cursor-pointer border transition-colors duration-150 ${
                          active
                            ? 'bg-[#0e5bd8] border-[#0e5bd8] text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-[#0e5bd8]/50 hover:text-[#0a2351]'
                        }`}
                      >
                        {qty}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cp-size"
                    className="block text-[13px] font-semibold text-[#0a2351] mb-1.5"
                  >
                    Size / Dimensions (Optional)
                  </label>
                  <input
                    id="cp-size"
                    type="text"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder="e.g. 9×6×3 in box or Medium–XL"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  />
                </div>

                <div>
                  <span className="block text-[13px] font-semibold text-[#0a2351] mb-1.5">
                    Artwork Status
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setArtworkReady('ready')}
                      className={`py-2 px-2 rounded-md text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                        artworkReady === 'ready'
                          ? 'bg-white text-[#0a2351] shadow-xs'
                          : 'text-slate-600 hover:text-[#0a2351]'
                      }`}
                    >
                      Artwork Ready
                    </button>
                    <button
                      type="button"
                      onClick={() => setArtworkReady('need-design')}
                      className={`py-2 px-2 rounded-md text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                        artworkReady === 'need-design'
                          ? 'bg-white text-[#0a2351] shadow-xs'
                          : 'text-slate-600 hover:text-[#0a2351]'
                      }`}
                    >
                      Need Design Help
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="cp-notes"
                  className="block text-[13px] font-semibold text-[#0a2351] mb-1.5"
                >
                  Colors, Material or Deadline Notes (Optional)
                </label>
                <textarea
                  id="cp-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share brand colors, packaging style, event date, or special finishing..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20 resize-none"
                />
              </div>
            </div>

            {/* Right: Live Summary Panel */}
            <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <h3 className="font-display font-bold text-[20px] text-[#0a2351]">
                  Your Print Summary
                </h3>
                <p className="mt-1 text-[13.5px] text-slate-500">
                  Final pricing is confirmed after reviewing size, colors, and
                  artwork.
                </p>

                <dl className="mt-6 divide-y divide-slate-100 text-[14px]">
                  <div className="py-3 flex items-start justify-between gap-4">
                    <dt className="text-slate-500 shrink-0">Item</dt>
                    <dd className="font-semibold text-[#0a2351] text-right">
                      {selectedItem}
                    </dd>
                  </div>
                  <div className="py-3 flex items-start justify-between gap-4">
                    <dt className="text-slate-500 shrink-0">Quantity</dt>
                    <dd className="font-semibold text-[#0a2351] text-right tabular-nums">
                      {quantity}
                    </dd>
                  </div>
                  <div className="py-3 flex items-start justify-between gap-4">
                    <dt className="text-slate-500 shrink-0">Finish</dt>
                    <dd className="font-semibold text-[#0a2351] text-right">
                      {finish}
                    </dd>
                  </div>
                  <div className="py-3 flex items-start justify-between gap-4">
                    <dt className="text-slate-500 shrink-0">Artwork</dt>
                    <dd className="font-semibold text-[#0a2351] text-right">
                      {artworkReady === 'ready'
                        ? 'Print-ready file'
                        : 'Design help needed'}
                    </dd>
                  </div>
                  {dimensions.trim() && (
                    <div className="py-3 flex items-start justify-between gap-4">
                      <dt className="text-slate-500 shrink-0">Size / Specs</dt>
                      <dd className="font-semibold text-[#0a2351] text-right break-words">
                        {dimensions.trim()}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-[13px] text-slate-600">
                  <Check className="w-4 h-4 text-[#0e5bd8] shrink-0" />
                  <span>Digital proof shared before final print run</span>
                </div>
              </div>

              <div className="mt-7 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onOpenQuote(selectedItem, builtSummary, quantity)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14.5px] px-5 py-3 rounded-full cursor-pointer transition-colors whitespace-nowrap"
                >
                  Request Custom Quote
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-[#0a2351] font-semibold text-[14px] px-5 py-3 rounded-full transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#16a34a]" />
                  Send Spec on WhatsApp
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="max-w-xl mb-10">
          <h2 className="font-display font-bold text-[28px] sm:text-[32px] text-[#0a2351] tracking-tight text-balance">
            How Custom Orders Work
          </h2>
          <p className="mt-1.5 text-[15px] text-slate-600">
            Simple, transparent production from first inquiry to final pickup.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {PROCESS_STEPS.map((step) => (
            <div key={step.number} className="pt-5 border-t border-slate-200">
              <p className="font-display font-bold text-[22px] text-[#0e5bd8] tabular-nums">
                {step.number}
              </p>
              <h3 className="mt-2 font-display font-bold text-[18px] text-[#0a2351]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-[14.5px] text-slate-600 leading-relaxed">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
