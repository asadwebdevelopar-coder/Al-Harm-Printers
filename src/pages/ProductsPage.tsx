import { ArrowRight } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { useSiteContent } from '../context/SiteContentContext';

interface ProductsPageProps {
  onOpenQuote: (subject?: string) => void;
}

export function ProductsPage({ onOpenQuote }: ProductsPageProps) {
  const { content } = useSiteContent();
  return (
    <div className="bg-white">
      <PageBanner
        title="Our Products"
        subtitle="Explore Our Premium Printing Products"
        image={content.hero.whyChooseImage}
        imageAlt="Collection of colorful printed brochures, stickers, and cards"
      />

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-left mb-8">
          <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
            All Products
          </h2>
          <p className="mt-1 text-[15px] text-slate-600">
            High Quality Products at Best Prices
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.products.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onOpenQuote(product.title)}
              className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer text-center"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                <img
                  src={product.image}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-full bg-white text-[#0e5bd8] border border-[#0e5bd8]/20 shadow flex items-center justify-center group-hover:bg-[#0e5bd8] group-hover:text-white transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
              <div className="px-4 py-4">
                <h3 className="font-display font-bold text-[19px] text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors">
                  {product.title}
                </h3>
                <p className="mt-0.5 text-[13.5px] text-slate-500">
                  {product.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
