import {
  HomeServiceItem,
  PageRoute,
  PortfolioItem,
  ProductItem,
  ReviewItem,
  ServiceItem,
} from '../types';

export const BRAND = {
  name: 'Al Harm Printers',
  tagline: 'Your Trusted Printing Partner in Faisalabad',
  phone: '+92 333 6509512',
  phoneHref: 'tel:+923336509512',
  whatsappHref: 'https://wa.me/923336509512',
  email: 'info@alharmprinters.com',
  emailHref: 'mailto:info@alharmprinters.com',
  address: '3, Press Market, Aminpur Bazar, Clock Tower, Faisalabad',
  copyright: '© 2025 Al Harm Printers. All Rights Reserved.',
};

export const IMAGES = {
  heroPrinter: '/src/assets/images/hero_printer_1798452402916.jpg',
  flexPrinting: '/src/assets/images/flex_printing_1798452403619.jpg',
  flexCloseup: '/src/assets/images/card_flex_closeup.jpg',
  businessCards: '/src/assets/images/business_cards_1798452404008.jpg',
  businessCardsCloseup: '/src/assets/images/card_bc_closeup.jpg',
  weddingCards: '/src/assets/images/wedding_cards_1798452405052.jpg',
  weddingCardsCloseup: '/src/assets/images/card_wc_closeup.jpg',
  brochuresCollage: '/src/assets/images/brochures_collage_1798452404716.jpg',
  brochuresCard: '/src/assets/images/card_brochures.jpg',
  stickersCard: '/src/assets/images/card_stickers.jpg',
  labelsTagsCard: '/src/assets/images/card_labels_tags.jpg',
  flyersCard: '/src/assets/images/card_flyers.jpg',
  printingPressShop: '/src/assets/images/printing_press_shop_1798452404647.jpg',
};

export const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'products', label: 'Products' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'about', label: 'About Us' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export const HOME_SERVICES: HomeServiceItem[] = [
  { id: 'flex-printing', title: 'Flex Printing', image: IMAGES.flexPrinting },
  { id: 'business-cards', title: 'Business Cards', image: IMAGES.businessCards },
  { id: 'wedding-cards', title: 'Wedding Cards', image: IMAGES.weddingCards },
  { id: 'brochures', title: 'Brochures', image: IMAGES.brochuresCard },
  { id: 'stickers', title: 'Stickers', image: IMAGES.stickersCard },
];

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'flex-printing',
    title: 'Flex Printing',
    description: 'Large format prints for your brand.',
    image: IMAGES.flexPrinting,
    details: [
      'Outdoor & indoor vinyl banners',
      'Shop boards & standees',
      'Weather-resistant UV inks',
    ],
    turnaround: 'Same-day / 24 hours',
  },
  {
    id: 'business-cards',
    title: 'Business Cards',
    description: 'Make a lasting impression.',
    image: IMAGES.businessCards,
    details: [
      '300–400 GSM matte & gloss cards',
      'Gold foil & embossing options',
      'Rounded or standard corners',
    ],
    turnaround: '2–3 working days',
  },
  {
    id: 'wedding-cards',
    title: 'Wedding Cards',
    description: 'Beautiful designs for your special day.',
    image: IMAGES.weddingCards,
    details: [
      'Traditional & modern luxury invites',
      'Custom calligraphy & foil stamping',
      'Matching envelopes & RSVP inserts',
    ],
    turnaround: '4–6 working days',
  },
  {
    id: 'brochures',
    title: 'Brochures',
    description: 'Showcase your business.',
    image: IMAGES.brochuresCard,
    details: [
      'Bi-fold, tri-fold & Z-fold layouts',
      'Vibrant full-color offset printing',
      'Art card & glossy paper finishes',
    ],
    turnaround: '2–4 working days',
  },
  {
    id: 'stickers',
    title: 'Stickers',
    description: 'Custom stickers for every need.',
    image: IMAGES.stickersCard,
    details: [
      'Waterproof vinyl & paper labels',
      'Custom die-cut shapes & sizes',
      'Strong adhesive for packaging',
    ],
    turnaround: '1–3 working days',
  },
  {
    id: 'printing-press',
    title: 'Printing Press',
    description: 'Bulk printing with highest quality.',
    image: IMAGES.printingPressShop,
    details: [
      'Letterheads, bill books & flyers',
      'High-volume commercial offset runs',
      'Color-accurate proof matching',
    ],
    turnaround: '3–5 working days',
  },
];

export const PRODUCTS_LIST: ProductItem[] = [
  {
    id: 'prod-business-cards',
    title: 'Business Cards',
    subtitle: 'Matte & Glossy',
    image: IMAGES.businessCardsCloseup,
    specs: '350 GSM Art Card · Single or Double Sided',
  },
  {
    id: 'prod-wedding-cards',
    title: 'Wedding Cards',
    subtitle: 'Custom Designs',
    image: IMAGES.weddingCardsCloseup,
    specs: 'Textured Pearl & Gold Foil Finishes',
  },
  {
    id: 'prod-brochures',
    title: 'Brochures',
    subtitle: 'Tri-Fold & Bi-Fold',
    image: IMAGES.brochuresCard,
    specs: '150–250 GSM Gloss or Matte Paper',
  },
  {
    id: 'prod-flex-banners',
    title: 'Flex Banners',
    subtitle: 'Indoor & Outdoor',
    image: IMAGES.flexCloseup,
    specs: 'High-Resolution Star & China Flex',
  },
  {
    id: 'prod-stickers',
    title: 'Stickers',
    subtitle: 'Custom Die-Cut',
    image: IMAGES.stickersCard,
    specs: 'Vinyl, Transparent & Paper Stickers',
  },
  {
    id: 'prod-labels-tags',
    title: 'Labels & Tags',
    subtitle: 'Packaging & Retail',
    image: IMAGES.labelsTagsCard,
    specs: 'Hang Tags, Product Labels & Barcodes',
  },
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'port-1',
    title: 'Outdoor Billboard Flex Campaign',
    category: 'Flex Printing',
    image: IMAGES.flexPrinting,
    client: 'Commercial Display · Faisalabad',
  },
  {
    id: 'port-2',
    title: 'Executive Matte Business Cards',
    category: 'Business Cards',
    image: IMAGES.businessCards,
    client: 'Corporate Identity Set',
  },
  {
    id: 'port-3',
    title: 'Golden Floral Wedding Invitation',
    category: 'Wedding Cards',
    image: IMAGES.weddingCards,
    client: 'Custom Luxury Foil Card',
  },
  {
    id: 'port-4',
    title: 'Grand Opening Banner Print',
    category: 'Flex Printing',
    image: IMAGES.flexCloseup,
    client: 'Retail Store Launch',
  },
  {
    id: 'port-5',
    title: 'High-Speed Commercial Offset Run',
    category: 'Others',
    image: IMAGES.printingPressShop,
    client: 'Al Harm Production Press',
  },
  {
    id: 'port-6',
    title: 'Promotional Flyers & Stickers',
    category: 'Others',
    image: IMAGES.flyersCard,
    client: 'Seasonal Campaign Print',
  },
];

export const REVIEWS_LIST: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Asim Ali Gill',
    meta: '1 review · 1 photo',
    rating: 5,
    timeAgo: 'a week ago',
    isNew: true,
    text: 'I received my order of flexes business cards and wedding cards very good quality with cheap rates. Highly Recommend!',
    initials: 'AG',
    likes: 4,
  },
  {
    id: 'rev-2',
    name: 'M Waleed Baig',
    meta: '2 reviews · 1 photo',
    rating: 5,
    timeAgo: 'a week ago',
    isNew: true,
    text: 'Very Good Quality of flex printing Highly Recommend!!',
    initials: 'WB',
    likes: 3,
  },
  {
    id: 'rev-3',
    name: 'Bilal Ahmad',
    meta: '5 reviews',
    rating: 5,
    timeAgo: '2 weeks ago',
    text: 'Best printing press in Press Market Faisalabad. Got 1000 business cards and brochures printed within 2 days with sharp colors.',
    initials: 'BA',
    likes: 6,
  },
  {
    id: 'rev-4',
    name: 'Usman Tariq',
    meta: '3 reviews · 2 photos',
    rating: 5,
    timeAgo: 'a month ago',
    text: 'Ordered wedding cards for my sister’s event. Everyone loved the paper finish and gold printing. Delivered right on time.',
    initials: 'UT',
    likes: 5,
  },
];

export const RATING_BREAKDOWN = [
  { stars: 5, percent: 100 },
  { stars: 4, percent: 0 },
  { stars: 3, percent: 0 },
  { stars: 2, percent: 0 },
  { stars: 1, percent: 0 },
];

export const WHY_CHOOSE_POINTS = [
  'Premium Quality',
  'Competitive Prices',
  'Professional Support',
  'On-Time Delivery',
];

export const ABOUT_HIGHLIGHTS = [
  'Years of Experience',
  'Modern Technology',
  'Skilled Team',
  '100% Customer Satisfaction',
];
