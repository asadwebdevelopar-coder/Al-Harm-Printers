export type PageRoute =
  | 'home'
  | 'services'
  | 'products'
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

