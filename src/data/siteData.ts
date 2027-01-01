import { BrandInfo, PageRoute, SiteContent } from '../types';

export const BRAND: BrandInfo = {
  name: 'Al Harm Printers',
  tagline:
    'Your trusted partner for premium flex printing, business cards, wedding cards, brochures, stickers, printed pens, and school copies in Faisalabad.',
  phone: '+92 300 6612345',
  phoneHref: 'tel:+923006612345',
  whatsappHref: 'https://wa.me/923006612345',
  email: 'info@alharmprinters.com',
  emailHref: 'mailto:info@alharmprinters.com',
  address: '3 Press Market, Aminpur Bazar, Clock Tower, Faisalabad',
  copyright: '© 2026 Al Harm Printers. All rights reserved.',
};

export const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'products', label: 'Products' },
  { id: 'custom-printing', label: 'Custom Printing' },
  { id: 'portfolio', label: 'Gallery' },
  { id: 'blog', label: 'Blog' },
  { id: 'about', label: 'About Us' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export const RATING_BREAKDOWN: { stars: number; percent: number }[] = [
  { stars: 5, percent: 94 },
  { stars: 4, percent: 4 },
  { stars: 3, percent: 1 },
  { stars: 2, percent: 1 },
  { stars: 1, percent: 0 },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: BRAND,
  hero: {
    titleLine1: 'Quality Printing',
    titleHighlight: 'Solutions',
    titleLine2: 'in Faisalabad',
    subtitleLine1:
      'From vibrant flex banners and gold-foil business cards to wedding invitations,',
    subtitleLine2:
      'packaging, printed pens, and school copies — delivered on time.',
    image: '/src/assets/images/hero_printer_1798452402916.jpg',
    whyChooseTitle: 'Why Choose Al Harm Printers?',
    whyChooseImage: '/src/assets/images/printing_press_shop_1798452404647.jpg',
    aboutSummary:
      'Located at 3 Press Market, Aminpur Bazar near Clock Tower, Al Harm Printers serves businesses, schools, event planners, and families across Faisalabad with high-resolution digital, offset, and large-format printing.',
    aboutImage: '/src/assets/images/printing_press_shop_1798452404647.jpg',
    mission:
      'To deliver crisp, color-accurate printing with honest pricing and reliable turnaround times for every order — big or small.',
    vision:
      'To be Faisalabad’s most dependable one-stop printing press for commercial branding, stationery, and special occasion prints.',
  },
  whyChoosePoints: [
    'Sharp, true-to-color offset and large-format printing',
    'Premium stocks including matte, velvet, spot UV, and gold foil',
    'Fast turnaround times with rush order support',
    'Dedicated design guidance and proofing before final print',
    'Competitive bulk rates for businesses, schools, and retailers',
    'Convenient Press Market location near Clock Tower, Faisalabad',
  ],
  aboutHighlights: [
    '10+ years serving Faisalabad businesses and families',
    'Modern Heidelberg-class offset and eco-solvent flex presses',
    'Full custom finishing: die-cutting, lamination, foiling & binding',
    'Trusted by 500+ repeat corporate, retail, and school clients',
  ],
  services: [
    {
      id: 'business-cards',
      title: 'Business Cards',
      description:
        'Make a lasting first impression with crisp matte, glossy, textured, velvet, and gold-foil visiting cards.',
      image: '/src/assets/images/business_cards_1798452404008.jpg',
      details: [
        '350gsm–400gsm premium art card stock',
        'Matte, gloss, velvet lamination & spot UV options',
        'Single or double-sided full-color printing',
        'Raised gold/silver foil and rounded corners available',
      ],
      turnaround: '2–3 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'bc-gold-foil',
          name: 'Gold Foil Business Cards',
          description:
            'Luxury thick cards finished with metallic gold foil stamping for logos and names.',
          spec: '400gsm · Velvet Matte · Gold Foil',
          turnaround: '3–4 days',
          image: '/src/assets/images/prod_bc_gold.jpg',
          imageFit: 'cover',
        },
        {
          id: 'bc-black-matte',
          name: 'Matte Black Visiting Cards',
          description:
            'Executive dark cards with high-contrast spot UV and silky soft-touch lamination.',
          spec: '400gsm · Soft Touch · Spot UV',
          turnaround: '2–3 days',
          image: '/src/assets/images/prod_bc_black.jpg',
          imageFit: 'cover',
        },
        {
          id: 'bc-classic-white',
          name: 'Classic Matte White Cards',
          description:
            'Clean, sharp double-sided corporate cards ideal for everyday networking and sales teams.',
          spec: '350gsm · Matte Laminated · Double Sided',
          turnaround: '1–2 days',
          image: '/src/assets/images/prod_bc_white.jpg',
          imageFit: 'cover',
        },
        {
          id: 'bc-standard-closeup',
          name: 'Embossed & Rounded Cards',
          description:
            'Tactile embossed lettering with custom die-cut rounded corners for standout branding.',
          spec: '350gsm–400gsm · Embossed · Rounded',
          turnaround: '3 days',
          image: '/src/assets/images/card_bc_closeup.jpg',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'wedding-cards',
      title: 'Wedding Cards',
      description:
        'Elegant boxed invitations, laser-cut sleeves, RSVP sets, and traditional shadi cards crafted to perfection.',
      image: '/src/assets/images/wedding_cards_1798452405052.jpg',
      details: [
        'Custom Urdu and English typography & calligraphy',
        'Gold foil, laser-cut filigree, and acrylic accents',
        'Matching envelopes, RSVP inserts, and mithai tags',
        'Rigid luxury invitation boxes for grand events',
      ],
      turnaround: '4–7 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'wc-luxury-box',
          name: 'Royal Boxed Wedding Cards',
          description:
            'Rigid keepsake invitation boxes lined with velvet texture and metallic gold crest.',
          spec: 'Hard Box · Foil Stamping · Custom Insert',
          turnaround: '5–7 days',
          image: '/src/assets/images/prod_wc_box.jpg',
          imageFit: 'cover',
        },
        {
          id: 'wc-floral-envelope',
          name: 'Floral Envelope Invitations',
          description:
            'Romantic printed envelopes with custom wax seals and coordinated event cards.',
          spec: 'Pearl Stock · Printed Envelope · Seal',
          turnaround: '4–5 days',
          image: '/src/assets/images/prod_wc_env.jpg',
          imageFit: 'cover',
        },
        {
          id: 'wc-rsvp-set',
          name: 'Multi-Card Nikah & Valima Set',
          description:
            'Complete Mehndi, Barat, and Valima inserts bundled cleanly inside a bespoke pocket.',
          spec: '3–4 Piece Set · Textured Card · Ribbon',
          turnaround: '4–6 days',
          image: '/src/assets/images/prod_wc_rsvp.jpg',
          imageFit: 'cover',
        },
        {
          id: 'wc-classic-shadi',
          name: 'Classic Laser-Cut Shadi Cards',
          description:
            'Intricate gold-accented laser-cut sleeves suitable for traditional and modern themes.',
          spec: 'Laser Cut · Metallic Ink · Custom Script',
          turnaround: '4–5 days',
          image: '/src/assets/images/card_wc_closeup.jpg',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'brochures',
      title: 'Brochures',
      description:
        'High-impact flyers, tri-fold brochures, restaurant menus, company profiles, and presentation folders.',
      image: '/src/assets/images/brochures_collage_1798452404716.jpg',
      details: [
        '130gsm–250gsm gloss or matte art paper',
        'Bi-fold, tri-fold, Z-fold, and saddle-stitched booklets',
        'Crisp image reproduction for product catalogs & menus',
        'Custom pocket folders with business card slits',
      ],
      turnaround: '2–4 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'br-product-catalog',
          name: 'Product Catalogs & Profiles',
          description:
            'Professionally bound multi-page catalogs for textile mills, manufacturers, and showrooms.',
          spec: 'A4 / A5 · 150gsm Art Paper · Staple / Perfect Bind',
          turnaround: '3–5 days',
          image: '/src/assets/images/prod_br_catalog.jpg',
          imageFit: 'cover',
        },
        {
          id: 'br-restaurant-menu',
          name: 'Laminated Restaurant Menus',
          description:
            'Spill-resistant laminated café and restaurant menus with vibrant food photography.',
          spec: '300gsm · Matte / Gloss Lamination',
          turnaround: '2–3 days',
          image: '/src/assets/images/prod_br_menu.jpg',
          imageFit: 'cover',
        },
        {
          id: 'br-pocket-folder',
          name: 'Corporate Presentation Folders',
          description:
            'Die-cut branded folders with inner pockets for proposals, quotations, and real estate kits.',
          spec: '350gsm · Pocket + Card Slit · Laminated',
          turnaround: '3–4 days',
          image: '/src/assets/images/prod_br_folder.jpg',
          imageFit: 'cover',
        },
        {
          id: 'br-trifold',
          name: 'Tri-Fold Marketing Brochures',
          description:
            'Sharp, creased tri-fold brochures designed for campaigns, clinics, and trade exhibitions.',
          spec: '170gsm Art Paper · Double Sided · Creased',
          turnaround: '2–3 days',
          image: '/src/assets/images/card_brochures.jpg',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'stickers',
      title: 'Stickers',
      description:
        'Waterproof vinyl stickers, clear bottle labels, jar decals, custom die-cut stickers, and garment hang tags.',
      image: '/src/assets/images/card_stickers.jpg',
      details: [
        'Waterproof matte, glossy, clear & metallic vinyl',
        'Precision kiss-cut sheets or individual die-cut shapes',
        'Strong adhesive suited for bottles, jars, boxes & glass',
        'Custom aesthetic sticker packs and brand seals',
      ],
      turnaround: '2–3 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'st-aesthetic-pack',
          name: 'Custom Die-Cut Sticker Sheets',
          description:
            'Vibrant kiss-cut sticker sheets for brands, planners, cafes, and merchandise giveaways.',
          spec: 'Waterproof Vinyl · Gloss / Matte · Custom Cut',
          turnaround: '2–3 days',
          image: '/assets/aistudio/image_0b446e23.png',
          imageFit: 'contain',
        },
        {
          id: 'st-bottle-labels',
          name: 'Waterproof Bottle Labels',
          description:
            'Oil- and moisture-resistant wrap-around labels for cosmetics, juices, and skincare bottles.',
          spec: 'Clear / White Vinyl · Scratch Resistant',
          turnaround: '2–3 days',
          image: '/src/assets/images/prod_st_bottles.jpg',
          imageFit: 'cover',
        },
        {
          id: 'st-jar-labels',
          name: 'Jar & Food Packaging Stickers',
          description:
            'Clean die-cut labels crafted for honey jars, bakery boxes, spices, and gourmet food packs.',
          spec: 'Food-Safe Face Stock · Roll or Sheet',
          turnaround: '2–3 days',
          image: '/src/assets/images/prod_st_jars.jpg',
          imageFit: 'cover',
        },
        {
          id: 'st-hang-tags',
          name: 'Apparel & Product Hang Tags',
          description:
            'Thick printed garment tags with punched eyelet holes for clothing brands and boutiques.',
          spec: '350gsm–400gsm · Hole Punched · Matte Finish',
          turnaround: '3–4 days',
          image: '/src/assets/images/prod_st_hangtag.jpg',
          imageFit: 'cover',
        },
        {
          id: 'st-logo-decals',
          name: 'Brand Logo Decal Stickers',
          description:
            'Colorful custom logo decals ready to stick on laptops, parcels, windows, and packaging.',
          spec: 'Die-Cut Vinyl · UV Resistant Ink',
          turnaround: '2 days',
          image: '/assets/aistudio/image_3d812ab7.png',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'flex-printing',
      title: 'Flex Printing',
      description:
        'Weather-resistant outdoor star flex banners, backlit glow signboards, roll-up standees, and event backdrops.',
      image: '/src/assets/images/flex_printing_1798452403619.jpg',
      details: [
        'High-DPI eco-solvent and outdoor UV flex printing',
        'Star flex, normal flex, backlit vinyl & panaflex boards',
        'Strong hemming, metal eyelets, and frame installation',
        'Portable roll-up and X-standees for events & shops',
      ],
      turnaround: 'Same day – 2 days',
      showOnHome: true,
      subProducts: [
        {
          id: 'fx-backlit-board',
          name: 'Backlit Glow Sign Boards',
          description:
            'High-contrast illuminated shopfront flex signage built to stay vivid day and night.',
          spec: 'Backlit Panaflex · LED Ready · Weatherproof',
          turnaround: '2–3 days',
          image: '/assets/aistudio/Backlit_Glow_Sign_Flex_43d0f3d1.png',
          imageFit: 'cover',
        },
        {
          id: 'fx-billboard',
          name: 'Outdoor Star Flex Billboards',
          description:
            'Large-format UV-resistant outdoor hoardings, street banners, and rooftop brand displays.',
          spec: 'Heavy Star Flex · High DPI · Eyelets',
          turnaround: '1–2 days',
          image: '/assets/aistudio/Star_Flex_Banner_Billboard_at_Dusk_a482b39a.png',
          imageFit: 'cover',
        },
        {
          id: 'fx-rollup-standee',
          name: 'Roll-Up Standees',
          description:
            'Retractable aluminum roll-up banners with carry bag for seminars, expos, and showrooms.',
          spec: '2.5×6 ft / 3×6 ft · Non-Curl Vinyl',
          turnaround: 'Same day – 1 day',
          image: '/src/assets/images/prod_rollup.jpg',
          imageFit: 'cover',
        },
        {
          id: 'fx-x-standee',
          name: 'X-Frame Display Standees',
          description:
            'Lightweight promotional X-standees perfect for retail stores, banks, and university events.',
          spec: '2×5 ft / 2.5×6 ft · Lightweight Frame',
          turnaround: '1 day',
          image: '/src/assets/images/prod_xstandee.jpg',
          imageFit: 'cover',
        },
        {
          id: 'fx-shopboard',
          name: 'Shop Facade Flex Banners',
          description:
            'Durable fascia banners tailored to exact shopfront measurements with crisp color output.',
          spec: 'Custom Width × Height · Reinforced Edges',
          turnaround: '1–2 days',
          image: '/src/assets/images/prod_shopboard.jpg',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'printing-press',
      title: 'Printing Press',
      description:
        'Bulk offset printing for bill books, invoice pads, letterheads, envelopes, packaging boxes, and wall calendars.',
      image: '/src/assets/images/printing_press_shop_1798452404647.jpg',
      details: [
        'Carbonless NCR duplicate & triplicate invoice books',
        'Custom printed product cartons & mailer boxes',
        'Company letterheads, envelopes, and desk calendars',
        'High-volume offset press rates with consistent quality',
      ],
      turnaround: '3–6 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'pp-invoice-books',
          name: 'Invoice & Bill Books (NCR)',
          description:
            'Numbered, perforated duplicate and triplicate receipt pads with custom business branding.',
          spec: 'Carbonless NCR · Sequential Numbering',
          turnaround: '3–4 days',
          image: '/src/assets/images/prod_pp_invoice.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pp-packaging-boxes',
          name: 'Custom Packaging Boxes',
          description:
            'Printed folding cartons and retail boxes tailored for garments, bakery, pharma, and gifts.',
          spec: '300–400gsm Card / Corrugated · Die-Cut',
          turnaround: '5–7 days',
          image: '/src/assets/images/prod_pp_boxes.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pp-envelopes',
          name: 'Printed Envelopes & Letterheads',
          description:
            'Coordinated office stationery sets that keep every invoice and letter unmistakably branded.',
          spec: '100gsm Offset Paper · Custom Sizes',
          turnaround: '2–3 days',
          image: '/src/assets/images/prod_pp_envelopes.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pp-calendars',
          name: 'Corporate Wall & Desk Calendars',
          description:
            'Spiral-bound annual calendars printed with your logo and contact details for year-round recall.',
          spec: 'Wire-O Bound · 170–250gsm Art Card',
          turnaround: '4–6 days',
          image: '/src/assets/images/prod_pp_calendar.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pp-flyers',
          name: 'Bulk Promotional Flyers',
          description:
            'Economical high-run A5 and A4 offset flyers for product launches, sales, and door drops.',
          spec: '115–150gsm Art Paper · Bulk Quantities',
          turnaround: '2–3 days',
          image: '/src/assets/images/card_flyers.jpg',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'printed-pens',
      title: 'Printed Pens',
      description:
        'Custom logo printed ballpoint pens, stylus pens, and executive gift box pen sets for branding and corporate giveaways.',
      image: '/src/assets/images/printed_pens_hero_1798546696030.jpg',
      details: [
        'Sharp pad printing and laser engraving for logos',
        'Plastic, matte metallic, and rubber-grip stylus pens',
        'Individual or paired executive presentation gift boxes',
        'Ideal for banks, schools, pharma, seminars & weddings',
      ],
      turnaround: '2–5 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'pen-bulk-promo',
          name: 'Bulk Promotional Printed Pens',
          description:
            'Cost-effective custom branded ballpoint pens printed cleanly with your company name and number.',
          spec: 'Blue / Black Ink · 1–2 Color Logo Print',
          turnaround: '2–3 days',
          image: '/src/assets/images/printed_pens_bulk_1798546735243.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pen-stylus',
          name: 'Metal Stylus Touch Pens',
          description:
            'Dual-purpose aluminum barrel pens with capacitive stylus tip and precision laser engraving.',
          spec: 'Metal Barrel · Laser Engraved · Stylus Tip',
          turnaround: '3–4 days',
          image: '/src/assets/images/printed_pens_stylus_1798546734447.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pen-gift-box',
          name: 'Executive Pen Gift Boxes',
          description:
            'Premium boxed corporate gift pens personalized for clients, managers, and event guests.',
          spec: 'Hard Gift Box · Engraved Pen · Custom Sleeve',
          turnaround: '3–5 days',
          image: '/src/assets/images/printed_pens_giftbox_1798546695770.jpg',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'school-copies',
      title: 'School Copies',
      description:
        'Custom school-branded notebooks, ruled exercise copies, student registers, and bulk session bundles.',
      image: '/src/assets/images/school_copies_registers_1798546696082.jpg',
      details: [
        'Custom full-color school logo & motto cover printing',
        'Ruled, narrow-line, broad-line, math grid & blank pages',
        'Bright white 60–70gsm writing paper with strong stitching',
        'Special bulk pricing for schools, colleges & academies',
      ],
      turnaround: '5–8 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'sc-ruled-copies',
          name: 'Custom Ruled School Copies',
          description:
            'Smooth-writing student notebooks customized with your school name, crest, and class details.',
          spec: '60–70gsm Paper · Ruled / Urdu / Math',
          turnaround: '5–7 days',
          image: '/src/assets/images/school_copies_ruled_1798546734998.jpg',
          imageFit: 'cover',
        },
        {
          id: 'sc-registers',
          name: 'Hardcover Student Registers',
          description:
            'Durable stitched and hardcover registers built to last the entire academic year.',
          spec: '160–300 Pages · Laminated Hard Cover',
          turnaround: '6–8 days',
          image: '/src/assets/images/school_copies_registers_1798546696082.jpg',
          imageFit: 'cover',
        },
        {
          id: 'sc-bundles',
          name: 'Annual School Copy Bundles',
          description:
            'Bulk shrink-wrapped notebook sets organized by grade for convenient session distribution.',
          spec: 'Custom Page Counts · Wholesale Rates',
          turnaround: '6–8 days',
          image: '/src/assets/images/school_copies_bundle_1798546774104.jpg',
          imageFit: 'cover',
        },
        {
          id: 'sc-stack',
          name: 'Custom Subject Stacks',
          description:
            'Color-coded subject notebooks making organization effortless for primary and senior students.',
          spec: 'Center-Pin / Section Sewn · Color Covers',
          turnaround: '5–7 days',
          image: '/src/assets/images/school_copies_stack_1798546734532.jpg',
          imageFit: 'cover',
        },
      ],
    },
    {
      id: 'packaging',
      title: 'Packaging',
      description:
        'Custom printed retail cartons, magnetic rigid gift boxes, corrugated mailer boxes, paper bags, and branded sleeves.',
      image: '/src/assets/images/custom_packaging_boxes_1798806593315.jpg',
      details: [
        '300gsm–400gsm art card, kraft & E-flute corrugated stocks',
        'Custom die-cut shapes, window cutouts & magnetic closures',
        'Matte, gloss, velvet lamination, embossing & gold foil',
        'Branded shopping bags, product sleeves & gift tissue',
      ],
      turnaround: '5–7 working days',
      showOnHome: true,
      subProducts: [
        {
          id: 'pk-rigid-boxes',
          name: 'Rigid Gift & Magnetic Boxes',
          description:
            'Luxury keepsake rigid boxes with custom embossing, foil stamping, and magnetic lid closures.',
          spec: 'Hardboard · Velvet / Matte · Foil Crest',
          turnaround: '5–7 days',
          image: '/src/assets/images/custom_packaging_boxes_1798806593315.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pk-retail-cartons',
          name: 'Retail Folding Cartons',
          description:
            'Sharp full-color folding boxes tailored for cosmetics, garments, bakery items, and electronics.',
          spec: '300–400gsm Art Card · Laminated',
          turnaround: '4–6 days',
          image: '/src/assets/images/product_packaging_boxes_1798460834847.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pk-diecut-boxes',
          name: 'Custom Die-Cut Product Boxes',
          description:
            'Brand-matched kraft and white corrugated mailers built to protect orders during delivery.',
          spec: 'Kraft / Corrugated · Custom Size',
          turnaround: '5–7 days',
          image: '/src/assets/images/prod_pp_boxes.jpg',
          imageFit: 'cover',
        },
        {
          id: 'pk-tags-sleeves',
          name: 'Sleeves, Tags & Brand Labels',
          description:
            'Coordinated belly bands, hang tags, and packaging seals that complete your unboxing look.',
          spec: '350gsm Card / Vinyl · Die-Cut',
          turnaround: '3–4 days',
          image: '/src/assets/images/card_labels_tags.jpg',
          imageFit: 'cover',
        },
      ],
    },
  ],
  products: [
    {
      id: 'prod-business-cards',
      title: 'Gold Foil Business Cards',
      subtitle: 'Visiting Cards',
      image: '/src/assets/images/product_gold_foil_cards_1798460834101.jpg',
      specs: '400gsm velvet card with metallic gold foil logo finish',
    },
    {
      id: 'prod-wedding-box',
      title: 'Luxury Wedding Box',
      subtitle: 'Wedding Cards',
      image: '/src/assets/images/product_wedding_box_1798460836187.jpg',
      specs: 'Rigid keepsake box with gold crest and custom event inserts',
    },
    {
      id: 'prod-rollup-standee',
      title: 'Roll-Up Standee',
      subtitle: 'Flex & Display',
      image: '/src/assets/images/product_roll_up_standee_1798460834095.jpg',
      specs: '3×6 ft non-curl vinyl banner with aluminum base & carry bag',
    },
    {
      id: 'prod-menu-catalog',
      title: 'Menu & Catalog Books',
      subtitle: 'Brochures',
      image: '/src/assets/images/product_menu_catalog_1798460834029.jpg',
      specs: 'Vibrant full-color laminated menus and bound company profiles',
    },
    {
      id: 'prod-clear-labels',
      title: 'Clear Vinyl Labels',
      subtitle: 'Stickers',
      image: '/src/assets/images/product_clear_labels_1798460834327.jpg',
      specs: 'Waterproof die-cut stickers for bottles, jars, and retail boxes',
    },
    {
      id: 'prod-packaging-boxes',
      title: 'Custom Packaging Boxes',
      subtitle: 'Printing Press',
      image: '/src/assets/images/product_packaging_boxes_1798460834847.jpg',
      specs: 'Full-color printed folding cartons & rigid retail gift boxes',
    },
    {
      id: 'prod-printed-pens',
      title: 'Custom Printed Pens',
      subtitle: 'Corporate Gifts',
      image: '/src/assets/images/printed_pens_hero_1798546696030.jpg',
      specs: 'Logo-printed ballpoint, stylus, and boxed gift pens in bulk',
    },
    {
      id: 'prod-school-copies',
      title: 'Custom School Copies',
      subtitle: 'Academic Supplies',
      image: '/src/assets/images/school_copies_registers_1798546696082.jpg',
      specs: 'Branded ruled notebooks, registers, and wholesale school bundles',
    },
  ],
  portfolio: [
    {
      id: 'port-1',
      title: 'Backlit Glow Signboard',
      category: 'Flex Printing',
      image: '/assets/aistudio/Backlit_Glow_Sign_Flex_43d0f3d1.png',
      client: 'D Ground Retail Plaza',
    },
    {
      id: 'port-2',
      title: 'Dusk Star Flex Billboard',
      category: 'Flex Printing',
      image: '/assets/aistudio/Star_Flex_Banner_Billboard_at_Dusk_a482b39a.png',
      client: 'Chenab Commercial Group',
    },
    {
      id: 'port-3',
      title: 'Gold Foil Executive Cards',
      category: 'Business Cards',
      image: '/src/assets/images/prod_bc_gold.jpg',
      client: 'Tariq Textile Exports',
    },
    {
      id: 'port-4',
      title: 'Matte Black Spot-UV Cards',
      category: 'Business Cards',
      image: '/src/assets/images/prod_bc_black.jpg',
      client: 'Prime Architects Faisalabad',
    },
    {
      id: 'port-5',
      title: 'Royal Boxed Shadi Card',
      category: 'Wedding Cards',
      image: '/src/assets/images/prod_wc_box.jpg',
      client: 'Private Family Event',
    },
    {
      id: 'port-6',
      title: 'Floral Envelope Invitation Set',
      category: 'Wedding Cards',
      image: '/src/assets/images/prod_wc_env.jpg',
      client: 'Malik Family Celebration',
    },
    {
      id: 'port-7',
      title: 'Product Catalog & Lookbook',
      category: 'Others',
      image: '/src/assets/images/prod_br_catalog.jpg',
      client: 'Kohinoor Home Linens',
    },
    {
      id: 'port-8',
      title: 'Custom Die-Cut Packaging',
      category: 'Others',
      image: '/src/assets/images/product_packaging_boxes_1798460834847.jpg',
      client: 'Lyallpur Sweets & Bakers',
    },
    {
      id: 'port-9',
      title: 'Waterproof Jar Labels',
      category: 'Others',
      image: '/src/assets/images/prod_st_jars.jpg',
      client: 'Organic Harvest Organics',
    },
    {
      id: 'port-10',
      title: 'Roll-Up Exhibition Standee',
      category: 'Flex Printing',
      image: '/src/assets/images/prod_rollup.jpg',
      client: 'Faisalabad Expo Center',
    },
    {
      id: 'port-11',
      title: 'Engraved Stylus Gift Pens',
      category: 'Others',
      image: '/src/assets/images/printed_pens_giftbox_1798546695770.jpg',
      client: 'City Business Forum',
    },
    {
      id: 'port-12',
      title: 'Branded School Copy Series',
      category: 'Others',
      image: '/src/assets/images/school_copies_bundle_1798546774104.jpg',
      client: 'Crescent Public Academy',
    },
  ],
  blogPosts: [
    {
      id: 'choose-business-card-finish',
      title: 'Matte vs. Gold Foil: Choosing the Right Business Card Finish',
      excerpt:
        'Learn how card weight, soft-touch lamination, and metallic foil shape first impressions when handing over your card.',
      category: 'Business Cards',
      date: 'March 12, 2026',
      readTime: '4 min read',
      author: 'Al Harm Printers Team',
      image: '/src/assets/images/business_cards_1798452404008.jpg',
      content: [
        'Your business card is often the only physical reminder a client keeps after a meeting. Choosing the right paper weight and coating instantly signals the quality of your brand.',
        'For classic corporate and consulting firms, 350gsm matte-laminated cards offer a clean, glare-free look that stays easy to write notes on. For luxury retail, real estate, and executive founders, upgrading to 400gsm velvet card with spot UV or gold foil makes your logo stand out under any light.',
        'Visit our Press Market shop in Faisalabad to feel actual printed samples before placing your bulk order.',
      ],
    },
    {
      id: 'outdoor-flex-durability-guide',
      title: 'Star Flex vs. Backlit Vinyl: Best Outdoor Signage for Faisalabad',
      excerpt:
        'Sun, heat, and monsoon rain test every signboard. Here is how to pick flex materials that stay sharp longer.',
      category: 'Flex Printing',
      date: 'March 4, 2026',
      readTime: '5 min read',
      author: 'Al Harm Printers Team',
      image: '/assets/aistudio/Star_Flex_Banner_Billboard_at_Dusk_a482b39a.png',
      content: [
        'Faisalabad’s intense summer sun can fade low-grade banners within weeks. Heavyweight star flex printed with UV-resistant eco-solvent inks holds deep blacks and bold brand colors far longer.',
        'If your shop remains busy after sunset, backlit panaflex with internal LED strips ensures effortless visibility from across the bazaar road.',
        'Always reinforce outer edges with clean hemming and rust-free metal eyelets so wind loads do not tear the corners.',
      ],
    },
    {
      id: 'wedding-card-trends-2026',
      title: 'Modern Wedding Invitation Trends: Boxes, Wax Seals & Foil',
      excerpt:
        'Explore the most requested wedding card formats for Nikah, Barat, and Valima celebrations this season.',
      category: 'Wedding Cards',
      date: 'February 22, 2026',
      readTime: '4 min read',
      author: 'Al Harm Printers Team',
      image: '/src/assets/images/wedding_cards_1798452405052.jpg',
      content: [
        'Couples today favor keepsake designs that guests actually keep on display. Rigid invitation boxes paired with soft velvet linings, metallic Urdu calligraphy, and custom wax seals lead the season.',
        'To keep timelines stress-free, finalize your wording and guest count 3–4 weeks before distribution so we can prepare a physical proof prior to full production.',
      ],
    },
    {
      id: 'custom-stickers-packaging',
      title: 'How Waterproof Stickers Elevate Small Business Packaging',
      excerpt:
        'Turn plain boxes, jars, and bottles into shelf-ready branded products without expensive custom tooling.',
      category: 'Stickers',
      date: 'February 10, 2026',
      readTime: '3 min read',
      author: 'Al Harm Printers Team',
      image: '/src/assets/images/card_stickers.jpg',
      content: [
        'If you sell homemade skincare, bakery treats, or apparel, waterproof die-cut vinyl stickers let you launch professional packaging in small batches.',
        'Clear vinyl labels create a seamless “no-label” look on glass jars and bottles, while matte white vinyl keeps barcodes and ingredient tables super crisp.',
      ],
    },
    {
      id: 'promotional-pens-branding',
      title: 'Why Custom Printed Pens Still Deliver High Brand Recall',
      excerpt:
        'Affordable corporate giveaways that keep your business name and phone number in customers’ hands daily.',
      category: 'Corporate Gifts',
      date: 'January 28, 2026',
      readTime: '3 min read',
      author: 'Al Harm Printers Team',
      image: '/src/assets/images/printed_pens_hero_1798546696030.jpg',
      content: [
        'Unlike flyers that get discarded within minutes, a smooth-writing branded pen stays on desks, inside pockets, and at reception counters for months.',
        'Choose bold pad-printed plastic pens for mass trade shows, or engraved metal stylus pens inside hard gift boxes for valued clients and seminars.',
      ],
    },
    {
      id: 'custom-school-copies-planning',
      title: 'Planning Custom School Copies Before the New Academic Session',
      excerpt:
        'Save money and ensure on-time delivery by ordering branded notebooks and registers ahead of peak season.',
      category: 'School Supplies',
      date: 'January 15, 2026',
      readTime: '4 min read',
      author: 'Al Harm Printers Team',
      image: '/src/assets/images/school_copies_registers_1798546696082.jpg',
      content: [
        'Ordering custom-branded school copies 3–4 weeks ahead of the session opening lets you lock in wholesale paper rates and avoid last-minute shortages.',
        'Specify page count, ruling style (broad, narrow, Urdu, or math grid), and cover lamination early so every grade receives consistent, durable notebooks.',
      ],
    },
  ],
  reviews: [
    {
      id: 'rev-1',
      name: 'Muhammad Usman',
      meta: 'Local Guide · 18 reviews',
      rating: 5,
      timeAgo: '2 weeks ago',
      isNew: true,
      text: 'Got our gold foil business cards and shopfront backlit board printed from Al Harm Printers. Color accuracy was spot-on and delivered right on the promised day!',
      initials: 'MU',
      likes: 12,
    },
    {
      id: 'rev-2',
      name: 'Ayesha Siddiqui',
      meta: '7 reviews',
      rating: 5,
      timeAgo: '1 month ago',
      isNew: true,
      text: 'We ordered 300 boxed wedding invitations with custom Urdu calligraphy. Every single card was spotless and the guests loved the velvet box finish.',
      initials: 'AS',
      likes: 9,
    },
    {
      id: 'rev-3',
      name: 'Bilal Ahmed',
      meta: '12 reviews',
      rating: 5,
      timeAgo: '2 months ago',
      text: 'Best press in Aminpur Bazar for bulk brochures, NCR bill books, and custom stickers. Very cooperative staff and fair pricing.',
      initials: 'BA',
      likes: 7,
    },
    {
      id: 'rev-4',
      name: 'Sana Tariq',
      meta: '5 reviews',
      rating: 5,
      timeAgo: '3 months ago',
      text: 'Ordered custom printed school copies and logo pens for our academy session. Paper quality and binding exceeded our expectations.',
      initials: 'ST',
      likes: 6,
    },
  ],
  customSections: [],
};
