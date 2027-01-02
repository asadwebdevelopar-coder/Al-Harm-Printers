import { ServiceItem, ServiceSubProduct } from '../types';

export interface PriceInfo {
  price: number;
  unitLabel: string;
}

const SUB_PRODUCT_PRICES: Record<string, PriceInfo> = {
  // Business Cards
  'bc-gold-foil': { price: 2800, unitLabel: 'per 100 cards' },
  'bc-black-matte': { price: 2400, unitLabel: 'per 100 cards' },
  'bc-classic-white': { price: 1500, unitLabel: 'per 100 cards' },
  'bc-standard-closeup': { price: 2200, unitLabel: 'per 100 cards' },
  'bc-black-gold-qr': { price: 2900, unitLabel: 'per 100 cards' },
  'bc-teal-cityscape': { price: 2100, unitLabel: 'per 100 cards' },
  'bc-royal-gold-crest': { price: 3100, unitLabel: 'per 100 cards' },
  'bc-emerald-gold-qr': { price: 3200, unitLabel: 'per 100 cards' },
  'bc-neon-gaming': { price: 2600, unitLabel: 'per 100 cards' },
  // Wedding Cards
  'wc-luxury-box': { price: 3500, unitLabel: 'per 10 boxes' },
  'wc-floral-envelope': { price: 2800, unitLabel: 'per 50 cards' },
  'wc-rsvp-set': { price: 3900, unitLabel: 'per 50 sets' },
  'wc-classic-shadi': { price: 2200, unitLabel: 'per 50 cards' },
  'wc-crimson-gold-rose': { price: 3400, unitLabel: 'per 50 cards' },
  'wc-lavender-floral': { price: 3000, unitLabel: 'per 50 cards' },
  'wc-sage-orchid': { price: 3200, unitLabel: 'per 50 cards' },
  'wc-golden-arch': { price: 3800, unitLabel: 'per 50 cards' },
  'wc-bespoke-calligraphy': { price: 2900, unitLabel: 'per 50 cards' },
  // Brochures
  'br-product-catalog': { price: 3200, unitLabel: 'per 10 catalogs' },
  'br-restaurant-menu': { price: 1950, unitLabel: 'per 10 menus' },
  'br-pocket-folder': { price: 4200, unitLabel: 'per 50 folders' },
  'br-trifold': { price: 2400, unitLabel: 'per 100 brochures' },
  'br-navy-gold-trifold': { price: 2700, unitLabel: 'per 100 brochures' },
  'br-business-proposal': { price: 3100, unitLabel: 'per 25 proposals' },
  'br-travel-promo-flyer': { price: 2500, unitLabel: 'per 100 brochures' },
  'br-bifold-profile': { price: 2600, unitLabel: 'per 100 brochures' },
  'br-a4-a5-flyers': { price: 1850, unitLabel: 'per 250 flyers' },
  // Stickers
  'st-aesthetic-pack': { price: 1200, unitLabel: 'per 10 sheets' },
  'st-bottle-labels': { price: 1400, unitLabel: 'per 100 labels' },
  'st-jar-labels': { price: 1500, unitLabel: 'per 100 labels' },
  'st-hang-tags': { price: 1800, unitLabel: 'per 100 tags' },
  'st-logo-decals': { price: 1300, unitLabel: 'per 100 decals' },
  'st-cozy-red-sheet': { price: 1250, unitLabel: 'per 10 sheets' },
  'st-burgundy-bow-sheet': { price: 1250, unitLabel: 'per 10 sheets' },
  'st-lavender-purple-sheet': { price: 1250, unitLabel: 'per 10 sheets' },
  'st-dark-minimal-sheet': { price: 1250, unitLabel: 'per 10 sheets' },
  // Flex Printing
  'fx-backlit-board': { price: 4800, unitLabel: 'per board (4×2 ft)' },
  'fx-billboard': { price: 3600, unitLabel: 'per banner (10×4 ft)' },
  'fx-rollup-standee': { price: 3800, unitLabel: 'per standee' },
  'fx-x-standee': { price: 2200, unitLabel: 'per standee' },
  'fx-shopboard': { price: 2900, unitLabel: 'per banner (8×3 ft)' },
  'fx-fascia-gold-board': { price: 6500, unitLabel: 'per board (custom)' },
  'fx-china-flex': { price: 2400, unitLabel: 'per banner (8×3 ft)' },
  'fx-travel-rollup': { price: 3900, unitLabel: 'per standee' },
  'fx-vinyl-wrap': { price: 2800, unitLabel: 'per banner (6×3 ft)' },
  // Printing Press
  'pp-invoice-books': { price: 2600, unitLabel: 'per 5 books' },
  'pp-packaging-boxes': { price: 4500, unitLabel: 'per 50 boxes' },
  'pp-envelopes': { price: 2200, unitLabel: 'per 100 sets' },
  'pp-calendars': { price: 3500, unitLabel: 'per 10 calendars' },
  'pp-flyers': { price: 2100, unitLabel: 'per 500 flyers' },
  'pp-offset-commercial': { price: 5500, unitLabel: 'per 1,000 sheets' },
  // Printed Pens
  'pen-bulk-promo': { price: 3200, unitLabel: 'per 50 pens' },
  'pen-stylus': { price: 4200, unitLabel: 'per 25 pens' },
  'pen-gift-box': { price: 2800, unitLabel: 'per 10 gift boxes' },
  // School Copies
  'sc-ruled-copies': { price: 4200, unitLabel: 'per 50 copies' },
  'sc-registers': { price: 3800, unitLabel: 'per 20 registers' },
  'sc-bundles': { price: 5400, unitLabel: 'per 10 bundles' },
  'sc-stack': { price: 4000, unitLabel: 'per 50 copies' },
  // Packaging
  'pk-rigid-boxes': { price: 5200, unitLabel: 'per 25 boxes' },
  'pk-retail-cartons': { price: 4500, unitLabel: 'per 50 cartons' },
  'pk-diecut-boxes': { price: 4800, unitLabel: 'per 50 boxes' },
  'pk-tags-sleeves': { price: 1850, unitLabel: 'per 100 sets' },
};

const SERVICE_DEFAULT_PRICES: Record<string, PriceInfo> = {
  'business-cards': { price: 1500, unitLabel: 'per 100 cards' },
  'wedding-cards': { price: 2200, unitLabel: 'per 50 cards' },
  brochures: { price: 1950, unitLabel: 'per pack' },
  stickers: { price: 1200, unitLabel: 'per 100 pcs' },
  'flex-printing': { price: 2200, unitLabel: 'per banner' },
  'printing-press': { price: 2100, unitLabel: 'per pack' },
  'printed-pens': { price: 2800, unitLabel: 'per pack' },
  'school-copies': { price: 3800, unitLabel: 'per pack' },
  packaging: { price: 4500, unitLabel: 'per 50 boxes' },
};

export function getSubProductPrice(sub: ServiceSubProduct): PriceInfo {
  if (typeof sub.price === 'number' && sub.price > 0) {
    return {
      price: Math.round(sub.price),
      unitLabel: sub.unitLabel || 'per pack',
    };
  }
  return SUB_PRODUCT_PRICES[sub.id] || { price: 1800, unitLabel: 'per pack' };
}

export function getServicePrice(service: ServiceItem): PriceInfo {
  if (service.subProducts.length > 0) {
    let lowest = getSubProductPrice(service.subProducts[0]);
    for (const sub of service.subProducts) {
      const info = getSubProductPrice(sub);
      if (info.price < lowest.price) {
        lowest = info;
      }
    }
    return lowest;
  }
  return (
    SERVICE_DEFAULT_PRICES[service.id] || {
      price: 1800,
      unitLabel: 'starting pack',
    }
  );
}
