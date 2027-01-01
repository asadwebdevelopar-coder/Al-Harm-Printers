export type PageRoute =
  | 'home'
  | 'services'
  | 'products'
  | 'custom-printing'
  | 'portfolio'
  | 'blog'
  | 'about'
  | 'reviews'
  | 'contact';

export interface HomeServiceItem {
  id: string;
  title: string;
  image: string;
}

export interface ServiceSubProduct {
  id: string;
  name: string;
  description: string;
  spec: string;
  turnaround: string;
  image: string;
  imageFit?: 'cover' | 'contain';
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image: string;
  details: string[];
  turnaround: string;
  subProducts: ServiceSubProduct[];
  showOnHome?: boolean;
}

export interface ProductItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  specs: string;
}

export type PortfolioCategory =
  | 'All'
  | 'Flex Printing'
  | 'Business Cards'
  | 'Wedding Cards'
  | 'Others';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All'>;
  image: string;
  client: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  meta: string;
  rating: number;
  timeAgo: string;
  isNew?: boolean;
  text: string;
  avatar?: string;
  initials: string;
  likes: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  image: string;
  content: string[];
}

export interface BrandInfo {
  name: string;
  tagline: string;
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  email: string;
  emailHref: string;
  address: string;
  copyright: string;
}

export interface HomeHeroInfo {
  titleLine1: string;
  titleHighlight: string;
  titleLine2: string;
  subtitleLine1: string;
  subtitleLine2: string;
  image: string;
  whyChooseTitle: string;
  whyChooseImage: string;
  aboutSummary: string;
  aboutImage: string;
  mission: string;
  vision: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  image?: string;
  buttonLabel?: string;
  buttonTarget?: PageRoute;
  theme: 'light' | 'tinted' | 'dark';
  enabled: boolean;
}

export interface SiteContent {
  brand: BrandInfo;
  hero: HomeHeroInfo;
  whyChoosePoints: string[];
  aboutHighlights: string[];
  services: ServiceItem[];
  products: ProductItem[];
  portfolio: PortfolioItem[];
  blogPosts: BlogPost[];
  reviews: ReviewItem[];
  customSections: CustomSectionItem[];
}

