import { GallerySection } from '../components/GallerySection';
import { PageBanner } from '../components/Layout';
import { useSiteContent } from '../context/SiteContentContext';

interface PortfolioPageProps {
  onOpenQuote: (subject?: string) => void;
}

export function PortfolioPage({ onOpenQuote }: PortfolioPageProps) {
  const { content } = useSiteContent();
  return (
    <div className="bg-white">
      <PageBanner
        title="Our Portfolio"
        subtitle="Our Work Speaks for Us"
        image={content.hero.aboutImage}
        imageAlt={`${content.brand.name} studio display and printing facility`}
      />
      <GallerySection
        title="Our Work Gallery"
        subtitle="A glimpse of our best printing projects"
        onOpenQuote={onOpenQuote}
      />
    </div>
  );
}
