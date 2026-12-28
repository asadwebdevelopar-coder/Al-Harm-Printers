import { GallerySection } from '../components/GallerySection';
import { PageBanner } from '../components/Layout';
import { IMAGES } from '../data/siteData';

interface PortfolioPageProps {
  onOpenQuote: (subject?: string) => void;
}

export function PortfolioPage({ onOpenQuote }: PortfolioPageProps) {
  return (
    <div className="bg-white">
      <PageBanner
        title="Our Portfolio"
        subtitle="Our Work Speaks for Us"
        image={IMAGES.printingPressShop}
        imageAlt="Al Harm Printers studio display and printing facility"
      />
      <GallerySection
        title="Our Work Gallery"
        subtitle="A glimpse of our best printing projects"
        onOpenQuote={onOpenQuote}
      />
    </div>
  );
}
