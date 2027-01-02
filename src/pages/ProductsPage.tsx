import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { formatPkr, useCart } from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';
import { ProductItem } from '../types';

interface ProductsPageProps {
  onOpenQuote: (subject?: string, details?: string, quantity?: string) => void;
}

function ProductImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 text-slate-400 px-4 text-center">
        <Package className="w-8 h-8 text-[#0e5bd8]/60" />
        <span className="mt-2 text-[12px] font-medium text-slate-500">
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
      className={className}
    />
  );
}

interface ProductModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (
    product: ProductItem,
    variant?: string,
    qty?: number,
    openDrawer?: boolean
  ) => void;
  onOpenQuote: (subject?: string, details?: string, quantity?: string) => void;
}

function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onOpenQuote,
}: ProductModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSelectedVariant(
      Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants[0]
        : ''
    );
    setQty(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const hasPrice = typeof product.price === 'number' && product.price > 0;
  const inStock = product.inStock !== false;
  const variants = Array.isArray(product.variants) ? product.variants : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3 top-3 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 shadow flex items-center justify-center cursor-pointer"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* Left Image */}
        <div className="bg-slate-100 aspect-[4/3] md:aspect-auto md:min-h-[360px]">
          <ProductImage
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Purchase Module */}
        <div className="p-6 flex flex-col justify-between gap-5">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">
              {product.category || product.subtitle}
              {inStock ? ' · In Stock' : ' · Made to Order'}
            </p>
            <h2
              id="pdp-title"
              className="mt-1.5 font-display font-bold text-[24px] leading-tight text-[#0a2351]"
            >
              {product.title}
            </h2>

            {hasPrice ? (
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display font-bold text-[24px] text-[#0e5bd8] tabular-nums">
                  {formatPkr(product.price!)}
                </span>
                {product.unitLabel && (
                  <span className="text-[13px] text-slate-500">
                    {product.unitLabel}
                  </span>
                )}
              </div>
            ) : (
              <p className="mt-3 text-[14px] font-semibold text-[#0e5bd8]">
                Custom Quote Pricing
              </p>
            )}

            <p className="mt-3 text-[14px] text-slate-600 leading-relaxed">
              {product.specs}
            </p>

            {variants.length > 0 && (
              <div className="mt-5">
                <span className="block text-[12.5px] font-semibold text-[#0a2351] mb-2">
                  Select Pack / Option
                </span>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const active = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-3 py-1.5 rounded-lg border text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#0e5bd8] border-[#0e5bd8] text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-[#0e5bd8]/50'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {hasPrice && (
              <div className="mt-5 flex items-center gap-3">
                <span className="text-[12.5px] font-semibold text-[#0a2351]">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-[13.5px] font-bold text-[#0a2351] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.min(500, prev + 1))}
                    aria-label="Increase quantity"
                    className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100">
            {hasPrice && inStock ? (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedVariant || undefined, qty, true);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14.5px] py-3 rounded-full cursor-pointer transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Order — {formatPkr(product.price! * qty)}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuote(
                  product.title,
                  selectedVariant ? `Selected option: ${selectedVariant}` : undefined,
                  String(qty)
                );
              }}
              className="w-full border border-slate-300 hover:bg-slate-50 text-[#0a2351] font-semibold text-[14px] py-2.5 rounded-full cursor-pointer transition-colors"
            >
              Request Bulk / Custom Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductsPage({ onOpenQuote }: ProductsPageProps) {
  const { content } = useSiteContent();
  const { addItem } = useCart();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of content.products) {
      const cat = (p.category || p.subtitle || '').trim();
      if (cat) set.add(cat);
    }
    return ['All', ...Array.from(set)];
  }, [content.products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return content.products.filter((p) => {
      const cat = (p.category || p.subtitle || '').trim();
      if (selectedCategory !== 'All' && cat !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.specs.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [content.products, selectedCategory, searchQuery]);

  const handleQuickAdd = (product: ProductItem) => {
    addItem(product, undefined, 1, false);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1500);
  };

  return (
    <div className="bg-white">
      <PageBanner
        title="Our Products"
        subtitle="Order ready-to-print packages online with Cash on Delivery across Pakistan"
        image={content.hero.whyChooseImage}
        imageAlt="Collection of colorful printed brochures, packaging boxes, stickers, and cards"
      />

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Heading + Trust Copy + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <div>
            <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
              Shop Printing Products
            </h2>
            <p className="mt-1.5 text-[14px] text-slate-600">
              Free delivery on orders Rs. 5,000+ · Cash on Delivery &amp; Bank
              Transfer · Digital proof before printing
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-full border border-slate-300 bg-white pl-10 pr-4 py-2 text-[14px] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
            />
          </div>
        </div>

        {/* Category Filter Segmented Controls */}
        <div
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full mb-8"
          role="tablist"
          aria-label="Filter products by category"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-[13px] font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-white text-[#0a2351] shadow-xs'
                    : 'text-slate-600 hover:text-[#0a2351]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3-Column E-Commerce Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 border border-slate-200 rounded-2xl">
            <p className="text-[15px] font-semibold text-[#0a2351]">
              No matching products found.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-3 text-[13.5px] font-semibold text-[#0e5bd8] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const hasPrice =
                typeof product.price === 'number' && product.price > 0;
              const isAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300"
                >
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="block relative aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer text-left"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>

                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <p className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-500">
                      {product.category || product.subtitle}
                    </p>

                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="mt-1 text-left cursor-pointer"
                    >
                      <h3 className="font-display font-bold text-[17.5px] text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors leading-snug">
                        {product.title}
                      </h3>
                    </button>

                    <p className="mt-1.5 text-[13.5px] text-slate-600 line-clamp-2 flex-1">
                      {product.specs}
                    </p>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        {hasPrice ? (
                          <>
                            <p className="font-display font-bold text-[16.5px] text-[#0a2351] tabular-nums leading-tight">
                              {formatPkr(product.price!)}
                            </p>
                            {product.unitLabel && (
                              <p className="text-[11.5px] text-slate-500 truncate">
                                {product.unitLabel}
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="text-[13.5px] font-semibold text-[#0e5bd8]">
                            Custom Pricing
                          </p>
                        )}
                      </div>

                      {hasPrice && product.inStock !== false ? (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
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
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenQuote(product.title)}
                          className="inline-flex items-center px-4 py-2 rounded-full text-[13px] font-semibold border border-[#0e5bd8] text-[#0e5bd8] hover:bg-[#0e5bd8] hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                        >
                          Get Quote
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={addItem}
        onOpenQuote={onOpenQuote}
      />
    </div>
  );
}
