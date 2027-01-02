-- ==========================================================================
-- Al Harm Printers — Complete Supabase (PostgreSQL) Schema & Website Content
-- Paste into Supabase Dashboard -> SQL Editor -> Run
-- ==========================================================================

BEGIN;

-- 1. TABLES
CREATE TABLE IF NOT EXISTS admin_users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'editor')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id                TEXT PRIMARY KEY DEFAULT 'default',
  brand_name        TEXT NOT NULL,
  tagline           TEXT NOT NULL,
  phone             TEXT NOT NULL,
  phone_href        TEXT NOT NULL,
  whatsapp_href     TEXT NOT NULL,
  email             TEXT NOT NULL,
  email_href        TEXT NOT NULL,
  address           TEXT NOT NULL,
  copyright_text    TEXT NOT NULL,
  hero_data         JSONB NOT NULL DEFAULT '{}'::jsonb,
  why_choose_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  about_highlights  JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  description  TEXT NOT NULL,
  image        TEXT NOT NULL,
  details      JSONB NOT NULL DEFAULT '[]'::jsonb,
  turnaround   TEXT NOT NULL,
  show_on_home BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS service_sub_products (
  id          TEXT PRIMARY KEY,
  service_id  TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  spec        TEXT NOT NULL,
  turnaround  TEXT NOT NULL,
  image       TEXT NOT NULL,
  image_fit   TEXT NOT NULL DEFAULT 'cover' CHECK (image_fit IN ('cover', 'contain')),
  price_pkr   INTEGER NOT NULL CHECK (price_pkr >= 0),
  unit_label  TEXT NOT NULL DEFAULT 'per pack',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  subtitle   TEXT NOT NULL,
  category   TEXT NOT NULL DEFAULT 'General',
  image      TEXT NOT NULL,
  specs      TEXT NOT NULL,
  price_pkr  INTEGER NOT NULL DEFAULT 0 CHECK (price_pkr >= 0),
  unit_label TEXT,
  in_stock   BOOLEAN NOT NULL DEFAULT TRUE,
  variants   JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id             TEXT PRIMARY KEY,
  customer_name  TEXT NOT NULL,
  phone          TEXT NOT NULL,
  city           TEXT NOT NULL,
  address        TEXT NOT NULL,
  notes          TEXT,
  payment_method TEXT NOT NULL DEFAULT 'cod' CHECK (payment_method IN ('cod', 'bank-transfer')),
  subtotal_pkr   INTEGER NOT NULL CHECK (subtotal_pkr >= 0),
  delivery_fee   INTEGER NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  total_pkr      INTEGER NOT NULL CHECK (total_pkr >= 0),
  status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'printing', 'delivered', 'cancelled')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id         BIGSERIAL PRIMARY KEY,
  order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  title      TEXT NOT NULL,
  variant    TEXT,
  price_pkr  INTEGER NOT NULL CHECK (price_pkr >= 0),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  image      TEXT
);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  category   TEXT NOT NULL CHECK (category IN ('Flex Printing', 'Business Cards', 'Wedding Cards', 'Others')),
  image      TEXT NOT NULL,
  client     TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  excerpt    TEXT NOT NULL,
  category   TEXT NOT NULL,
  post_date  TEXT NOT NULL,
  read_time  TEXT NOT NULL,
  author     TEXT NOT NULL,
  image      TEXT NOT NULL,
  content    JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  meta       TEXT NOT NULL DEFAULT 'Customer',
  rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  time_ago   TEXT NOT NULL DEFAULT 'Just now',
  is_new     BOOLEAN NOT NULL DEFAULT FALSE,
  text       TEXT NOT NULL,
  avatar     TEXT,
  initials   TEXT NOT NULL,
  likes      INTEGER NOT NULL DEFAULT 0 CHECK (likes >= 0),
  source     TEXT NOT NULL DEFAULT 'customer' CHECK (source IN ('seed', 'customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS custom_sections (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  subtitle      TEXT NOT NULL DEFAULT '',
  body          TEXT NOT NULL DEFAULT '',
  image         TEXT,
  button_label  TEXT,
  button_target TEXT,
  theme         TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'tinted', 'dark')),
  enabled       BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sub_products_service_id ON service_sub_products(service_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_category ON portfolio_items(category);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_admin_users_updated ON admin_users;
CREATE TRIGGER trg_admin_users_updated BEFORE UPDATE ON admin_users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS trg_site_settings_updated ON site_settings;
CREATE TRIGGER trg_site_settings_updated BEFORE UPDATE ON site_settings FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS trg_services_updated ON services;
CREATE TRIGGER trg_services_updated BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS trg_service_sub_products_updated ON service_sub_products;
CREATE TRIGGER trg_service_sub_products_updated BEFORE UPDATE ON service_sub_products FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS trg_products_updated ON products;
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS trg_orders_updated ON orders;
CREATE TRIGGER trg_orders_updated BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS trg_blog_posts_updated ON blog_posts;
CREATE TRIGGER trg_blog_posts_updated BEFORE UPDATE ON blog_posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS trg_custom_sections_updated ON custom_sections;
CREATE TRIGGER trg_custom_sections_updated BEFORE UPDATE ON custom_sections FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. SITE SETTINGS (1 row)
INSERT INTO site_settings (
  id, brand_name, tagline, phone, phone_href, whatsapp_href,
  email, email_href, address, copyright_text,
  hero_data, why_choose_points, about_highlights
) VALUES (
  'default', 'Al Harm Printers', 'Your trusted partner for premium flex printing, business cards, wedding cards, brochures, stickers, printed pens, and school copies in Faisalabad.', '+92 300 6612345', 'tel:+923006612345', 'https://wa.me/923006612345',
  'info@alharmprinters.com', 'mailto:info@alharmprinters.com', '3 Press Market, Aminpur Bazar, Clock Tower, Faisalabad', '© 2026 Al Harm Printers. All rights reserved.',
  '{"titleLine1":"Quality Printing","titleHighlight":"Solutions","titleLine2":"in Faisalabad","subtitleLine1":"From vibrant flex banners and gold-foil business cards to wedding invitations,","subtitleLine2":"packaging, printed pens, and school copies — delivered on time.","image":"/src/assets/images/hero_printer_1798452402916.jpg","whyChooseTitle":"Why Choose Al Harm Printers?","whyChooseImage":"/src/assets/images/printing_press_shop_1798452404647.jpg","aboutSummary":"Located at 3 Press Market, Aminpur Bazar near Clock Tower, Al Harm Printers serves businesses, schools, event planners, and families across Faisalabad with high-resolution digital, offset, and large-format printing.","aboutImage":"/src/assets/images/printing_press_shop_1798452404647.jpg","mission":"To deliver crisp, color-accurate printing with honest pricing and reliable turnaround times for every order — big or small.","vision":"To be Faisalabad’s most dependable one-stop printing press for commercial branding, stationery, and special occasion prints."}'::jsonb, '["Sharp, true-to-color offset and large-format printing","Premium stocks including matte, velvet, spot UV, and gold foil","Fast turnaround times with rush order support","Dedicated design guidance and proofing before final print","Competitive bulk rates for businesses, schools, and retailers","Convenient Press Market location near Clock Tower, Faisalabad"]'::jsonb, '["10+ years serving Faisalabad businesses and families","Modern Heidelberg-class offset and eco-solvent flex presses","Full custom finishing: die-cutting, lamination, foiling & binding","Trusted by 500+ repeat corporate, retail, and school clients"]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  brand_name = EXCLUDED.brand_name, tagline = EXCLUDED.tagline, phone = EXCLUDED.phone,
  phone_href = EXCLUDED.phone_href, whatsapp_href = EXCLUDED.whatsapp_href, email = EXCLUDED.email,
  email_href = EXCLUDED.email_href, address = EXCLUDED.address, copyright_text = EXCLUDED.copyright_text,
  hero_data = EXCLUDED.hero_data, why_choose_points = EXCLUDED.why_choose_points, about_highlights = EXCLUDED.about_highlights;

-- 3. SERVICES (9 rows)
INSERT INTO services (id, title, description, image, details, turnaround, show_on_home, sort_order) VALUES
  ('business-cards', 'Business Cards', 'Make a lasting first impression with crisp matte, glossy, textured, velvet, and gold-foil visiting cards.', '/src/assets/images/business_cards_1798452404008.jpg', '["350gsm–400gsm premium art card stock","Matte, gloss, velvet lamination & spot UV options","Single or double-sided full-color printing","Raised gold/silver foil and rounded corners available"]'::jsonb, '2–3 working days', TRUE, 1),
  ('wedding-cards', 'Wedding Cards', 'Elegant boxed invitations, laser-cut sleeves, RSVP sets, and traditional shadi cards crafted to perfection.', '/src/assets/images/wedding_cards_1798452405052.jpg', '["Custom Urdu and English typography & calligraphy","Gold foil, laser-cut filigree, and acrylic accents","Matching envelopes, RSVP inserts, and mithai tags","Rigid luxury invitation boxes for grand events"]'::jsonb, '4–7 working days', TRUE, 2),
  ('brochures', 'Brochures', 'High-impact flyers, tri-fold brochures, restaurant menus, company profiles, and presentation folders.', '/src/assets/images/brochures_collage_1798452404716.jpg', '["130gsm–250gsm gloss or matte art paper","Bi-fold, tri-fold, Z-fold, and saddle-stitched booklets","Crisp image reproduction for product catalogs & menus","Custom pocket folders with business card slits"]'::jsonb, '2–4 working days', TRUE, 3),
  ('stickers', 'Stickers', 'Waterproof vinyl stickers, clear bottle labels, jar decals, custom die-cut stickers, and garment hang tags.', '/src/assets/images/card_stickers.jpg', '["Waterproof matte, glossy, clear & metallic vinyl","Precision kiss-cut sheets or individual die-cut shapes","Strong adhesive suited for bottles, jars, boxes & glass","Custom aesthetic sticker packs and brand seals"]'::jsonb, '2–3 working days', TRUE, 4),
  ('flex-printing', 'Flex Printing', 'Weather-resistant outdoor star flex banners, backlit glow signboards, roll-up standees, and event backdrops.', '/src/assets/images/flex_printing_1798452403619.jpg', '["High-DPI eco-solvent and outdoor UV flex printing","Star flex, normal flex, backlit vinyl & panaflex boards","Strong hemming, metal eyelets, and frame installation","Portable roll-up and X-standees for events & shops"]'::jsonb, 'Same day – 2 days', TRUE, 5),
  ('printing-press', 'Printing Press', 'Bulk offset printing for bill books, invoice pads, letterheads, envelopes, packaging boxes, and wall calendars.', '/src/assets/images/printing_press_shop_1798452404647.jpg', '["Carbonless NCR duplicate & triplicate invoice books","Custom printed product cartons & mailer boxes","Company letterheads, envelopes, and desk calendars","High-volume offset press rates with consistent quality"]'::jsonb, '3–6 working days', TRUE, 6),
  ('printed-pens', 'Printed Pens', 'Custom logo printed ballpoint pens, stylus pens, and executive gift box pen sets for branding and corporate giveaways.', '/src/assets/images/printed_pens_hero_1798546696030.jpg', '["Sharp pad printing and laser engraving for logos","Plastic, matte metallic, and rubber-grip stylus pens","Individual or paired executive presentation gift boxes","Ideal for banks, schools, pharma, seminars & weddings"]'::jsonb, '2–5 working days', TRUE, 7),
  ('school-copies', 'School Copies', 'Custom school-branded notebooks, ruled exercise copies, student registers, and bulk session bundles.', '/src/assets/images/school_copies_registers_1798546696082.jpg', '["Custom full-color school logo & motto cover printing","Ruled, narrow-line, broad-line, math grid & blank pages","Bright white 60–70gsm writing paper with strong stitching","Special bulk pricing for schools, colleges & academies"]'::jsonb, '5–8 working days', TRUE, 8),
  ('packaging', 'Packaging', 'Custom printed retail cartons, magnetic rigid gift boxes, corrugated mailer boxes, paper bags, and branded sleeves.', '/src/assets/images/custom_packaging_boxes_1798806593315.jpg', '["300gsm–400gsm art card, kraft & E-flute corrugated stocks","Custom die-cut shapes, window cutouts & magnetic closures","Matte, gloss, velvet lamination, embossing & gold foil","Branded shopping bags, product sleeves & gift tissue"]'::jsonb, '5–7 working days', TRUE, 9)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, image = EXCLUDED.image, details = EXCLUDED.details, turnaround = EXCLUDED.turnaround, show_on_home = EXCLUDED.show_on_home, sort_order = EXCLUDED.sort_order;

-- 4. SERVICE SUB-PRODUCTS (62 rows)
INSERT INTO service_sub_products (id, service_id, name, description, spec, turnaround, image, image_fit, price_pkr, unit_label, sort_order) VALUES
  ('bc-gold-foil', 'business-cards', 'Gold Foil Business Cards', 'Luxury thick cards finished with metallic gold foil stamping for logos and names.', '400gsm · Velvet Matte · Gold Foil', '3–4 days', '/src/assets/images/prod_bc_gold.jpg', 'cover', 2800, 'per 100 cards', 1),
  ('bc-black-matte', 'business-cards', 'Matte Black Visiting Cards', 'Executive dark cards with high-contrast spot UV and silky soft-touch lamination.', '400gsm · Soft Touch · Spot UV', '2–3 days', '/src/assets/images/prod_bc_black.jpg', 'cover', 2400, 'per 100 cards', 2),
  ('bc-classic-white', 'business-cards', 'Classic Matte White Cards', 'Clean, sharp double-sided corporate cards ideal for everyday networking and sales teams.', '350gsm · Matte Laminated · Double Sided', '1–2 days', '/src/assets/images/prod_bc_white.jpg', 'cover', 1500, 'per 100 cards', 3),
  ('bc-standard-closeup', 'business-cards', 'Embossed & Rounded Cards', 'Tactile embossed lettering with custom die-cut rounded corners for standout branding.', '350gsm–400gsm · Embossed · Rounded', '3 days', '/src/assets/images/card_bc_closeup.jpg', 'cover', 2200, 'per 100 cards', 4),
  ('bc-black-gold-qr', 'business-cards', 'Black & Gold QR Visiting Cards', 'Luxury dark cards with sweeping gold foil accents, monogram crest, and scannable QR code.', '400gsm · Velvet Matte · Gold Foil & QR', '3–4 days', '/assets/aistudio/image_1dd1bf2f.png', 'cover', 2900, 'per 100 cards', 5),
  ('bc-teal-cityscape', 'business-cards', 'Modern Cityscape Double-Sided Cards', 'Vibrant full-color front and back corporate cards featuring crisp teal curved layout.', '350gsm · Gloss / Matte · Double Sided', '2–3 days', '/assets/aistudio/image_a480018a.png', 'contain', 2100, 'per 100 cards', 6),
  ('bc-royal-gold-crest', 'business-cards', 'Royal Maroon & Gold Crest Cards', 'Deep burgundy and metallic gold rounded-corner executive cards with laurel monogram styling.', '400gsm · Soft Touch · Gold Foil', '3–4 days', '/assets/aistudio/image_ac2319c0.png', 'cover', 3100, 'per 100 cards', 7),
  ('bc-emerald-gold-qr', 'business-cards', 'Emerald & Gold Rounded QR Cards', 'Two-tone emerald green and matte black visiting cards finished with gold curves and QR code.', '400gsm · Rounded Corners · Spot Foil', '3–4 days', '/assets/aistudio/image_b61d3ce0.png', 'contain', 3200, 'per 100 cards', 8),
  ('bc-neon-gaming', 'business-cards', 'Neon Gradient Rounded Cards', 'High-contrast cyan and magenta UV-printed cards designed for studios, gamers, and creators.', '350gsm · Matte Black · Vivid UV', '2–3 days', '/assets/aistudio/image_c0e203c1.png', 'cover', 2600, 'per 100 cards', 9),
  ('wc-luxury-box', 'wedding-cards', 'Royal Boxed Wedding Cards', 'Rigid keepsake invitation boxes lined with velvet texture and metallic gold crest.', 'Hard Box · Foil Stamping · Custom Insert', '5–7 days', '/src/assets/images/prod_wc_box.jpg', 'cover', 3500, 'per 10 boxes', 1),
  ('wc-floral-envelope', 'wedding-cards', 'Floral Envelope Invitations', 'Romantic printed envelopes with custom wax seals and coordinated event cards.', 'Pearl Stock · Printed Envelope · Seal', '4–5 days', '/src/assets/images/prod_wc_env.jpg', 'cover', 2800, 'per 50 cards', 2),
  ('wc-rsvp-set', 'wedding-cards', 'Multi-Card Nikah & Valima Set', 'Complete Mehndi, Barat, and Valima inserts bundled cleanly inside a bespoke pocket.', '3–4 Piece Set · Textured Card · Ribbon', '4–6 days', '/src/assets/images/prod_wc_rsvp.jpg', 'cover', 3900, 'per 50 sets', 3),
  ('wc-classic-shadi', 'wedding-cards', 'Classic Laser-Cut Shadi Cards', 'Intricate gold-accented laser-cut sleeves suitable for traditional and modern themes.', 'Laser Cut · Metallic Ink · Custom Script', '4–5 days', '/src/assets/images/card_wc_closeup.jpg', 'cover', 2200, 'per 50 cards', 4),
  ('wc-crimson-gold-rose', 'wedding-cards', 'Crimson Velvet & Gold Rose Card', 'Rich maroon floral wedding invitation finished with metallic gold calligraphy and Bismillah header.', '350gsm Velvet · Gold Foil · Custom Text', '4–6 days', '/assets/aistudio/image_0d601109.png', 'contain', 3400, 'per 50 cards', 5),
  ('wc-lavender-floral', 'wedding-cards', 'Lavender Floral Wax-Seal Card', 'Soft purple botanical wedding suite complete with matching lined envelope and wax seal accent.', 'Pearl Card · Floral Envelope · Wax Seal', '4–5 days', '/assets/aistudio/image_63105c58.png', 'contain', 3000, 'per 50 cards', 6),
  ('wc-sage-orchid', 'wedding-cards', 'Sage Orchid Islamic Nikah Card', 'Elegant ivory and sage green floral invitation with Surah verse header and custom monogram seal.', 'Textured Cotton · Foil Seal · Envelopes', '4–6 days', '/assets/aistudio/image_6c3171a9.png', 'contain', 3200, 'per 50 cards', 7),
  ('wc-golden-arch', 'wedding-cards', 'Golden Arch Laser Wedding Card', 'Luminous Mughal-arch gold-trimmed invitation paired with ornate laser-cut side lattice border.', 'Laser Cut · Metallic Gold · Embossed', '5–7 days', '/assets/aistudio/image_b360331c.png', 'contain', 3800, 'per 50 cards', 8),
  ('wc-bespoke-calligraphy', 'wedding-cards', 'Custom Calligraphy Invitation Suite', 'Coordinated Urdu or English wedding cards with gilded borders, ribbons, and matching RSVP inserts.', '300–350gsm · Ribbon Wrap · Gold Ink', '4–6 days', '/src/assets/images/wedding_cards_1798452405052.jpg', 'cover', 2900, 'per 50 cards', 9),
  ('br-product-catalog', 'brochures', 'Product Catalogs & Profiles', 'Professionally bound multi-page catalogs for textile mills, manufacturers, and showrooms.', 'A4 / A5 · 150gsm Art Paper · Staple / Perfect Bind', '3–5 days', '/src/assets/images/prod_br_catalog.jpg', 'cover', 3200, 'per 10 catalogs', 1),
  ('br-restaurant-menu', 'brochures', 'Laminated Restaurant Menus', 'Spill-resistant laminated café and restaurant menus with vibrant food photography.', '300gsm · Matte / Gloss Lamination', '2–3 days', '/src/assets/images/prod_br_menu.jpg', 'cover', 1950, 'per 10 menus', 2),
  ('br-pocket-folder', 'brochures', 'Corporate Presentation Folders', 'Die-cut branded folders with inner pockets for proposals, quotations, and real estate kits.', '350gsm · Pocket + Card Slit · Laminated', '3–4 days', '/src/assets/images/prod_br_folder.jpg', 'cover', 4200, 'per 50 folders', 3),
  ('br-trifold', 'brochures', 'Tri-Fold Marketing Brochures', 'Sharp, creased tri-fold brochures designed for campaigns, clinics, and trade exhibitions.', '170gsm Art Paper · Double Sided · Creased', '2–3 days', '/src/assets/images/card_brochures.jpg', 'cover', 2400, 'per 100 brochures', 4),
  ('br-navy-gold-trifold', 'brochures', 'Company Navy & Gold Tri-Fold', 'Executive double-sided navy and gold corporate brochure with crisp multi-panel folding.', '170–200gsm Art Paper · Full Color', '2–3 days', '/assets/aistudio/image_41187cc3.png', 'contain', 2700, 'per 100 brochures', 5),
  ('br-business-proposal', 'brochures', 'Corporate Business Proposal Cover', 'Clean architectural cover layouts for international bids, annual reports, and client proposals.', 'A4 · 250gsm Cover · Bound Sets', '2–4 days', '/assets/aistudio/image_df513c9c.png', 'contain', 3100, 'per 25 proposals', 6),
  ('br-travel-promo-flyer', 'brochures', 'Tourism & Event Promo Brochure', 'Bold photo-rich service flyers crafted for travel agencies, tours, real estate, and offers.', 'A4 / A5 · 150gsm Gloss Art Paper', '2–3 days', '/assets/aistudio/image_e4fe028f.png', 'contain', 2500, 'per 100 brochures', 7),
  ('br-bifold-profile', 'brochures', 'Bi-Fold Company Profiles', 'Spacious double-panel foldouts showcasing product lines, visuals, and brand credentials.', '200–250gsm · Matte or Gloss', '2–3 days', '/src/assets/images/brochures_collage_1798452404716.jpg', 'cover', 2600, 'per 100 brochures', 8),
  ('br-a4-a5-flyers', 'brochures', 'A4 / A5 Promotional Flyers', 'Vibrant full-color campaign handouts ideal for store launches, events, and seasonal sales.', '130–150gsm Art Paper · Fast Run', '1–2 days', '/src/assets/images/card_flyers.jpg', 'cover', 1850, 'per 250 flyers', 9),
  ('st-aesthetic-pack', 'stickers', 'Custom Die-Cut Sticker Sheets', 'Vibrant kiss-cut sticker sheets for brands, planners, cafes, and merchandise giveaways.', 'Waterproof Vinyl · Gloss / Matte · Custom Cut', '2–3 days', '/assets/aistudio/image_0b446e23.png', 'contain', 1200, 'per 10 sheets', 1),
  ('st-bottle-labels', 'stickers', 'Waterproof Bottle Labels', 'Oil- and moisture-resistant wrap-around labels for cosmetics, juices, and skincare bottles.', 'Clear / White Vinyl · Scratch Resistant', '2–3 days', '/src/assets/images/prod_st_bottles.jpg', 'cover', 1400, 'per 100 labels', 2),
  ('st-jar-labels', 'stickers', 'Jar & Food Packaging Stickers', 'Clean die-cut labels crafted for honey jars, bakery boxes, spices, and gourmet food packs.', 'Food-Safe Face Stock · Roll or Sheet', '2–3 days', '/src/assets/images/prod_st_jars.jpg', 'cover', 1500, 'per 100 labels', 3),
  ('st-hang-tags', 'stickers', 'Apparel & Product Hang Tags', 'Thick printed garment tags with punched eyelet holes for clothing brands and boutiques.', '350gsm–400gsm · Hole Punched · Matte Finish', '3–4 days', '/src/assets/images/prod_st_hangtag.jpg', 'cover', 1800, 'per 100 tags', 4),
  ('st-logo-decals', 'stickers', 'Brand Logo Decal Stickers', 'Colorful custom logo decals ready to stick on laptops, parcels, windows, and packaging.', 'Die-Cut Vinyl · UV Resistant Ink', '2 days', '/assets/aistudio/image_3d812ab7.png', 'cover', 1300, 'per 100 decals', 5),
  ('st-cozy-red-sheet', 'stickers', 'Cozy Red Aesthetic Sticker Sheet', 'Themed burgundy coffee, floral, and lifestyle kiss-cut vinyl stickers on easy-peel sheets.', 'Waterproof Vinyl · Gloss / Matte', '2–3 days', '/assets/aistudio/image_58a8e7ed.png', 'contain', 1250, 'per 10 sheets', 6),
  ('st-burgundy-bow-sheet', 'stickers', 'Burgundy Aesthetic Sticker Pack', 'Crisp contour-cut ribbons, hearts, and cafe sticker packs great for journals and gift boxes.', 'Die-Cut Vinyl · Strong Adhesive', '2–3 days', '/assets/aistudio/image_b0520ea6.png', 'contain', 1250, 'per 10 sheets', 7),
  ('st-lavender-purple-sheet', 'stickers', 'Lavender Purple Sticker Sheet', 'Pastel violet illustrated vinyl sticker sheets ideal for boutiques, stationery sets, and laptops.', 'Waterproof Vinyl · Vibrant Color', '2–3 days', '/assets/aistudio/image_b8923be8.png', 'contain', 1250, 'per 10 sheets', 8),
  ('st-dark-minimal-sheet', 'stickers', 'Black & White Minimal Sticker Pack', 'Monochrome cute animal, quote, and camera vinyl decals cut cleanly with matte finish.', 'Scratch-Resistant Vinyl · Kiss-Cut', '2–3 days', '/assets/aistudio/image_d7c04c67.png', 'contain', 1250, 'per 10 sheets', 9),
  ('fx-backlit-board', 'flex-printing', 'Backlit Glow Sign Boards', 'High-contrast illuminated shopfront flex signage built to stay vivid day and night.', 'Backlit Panaflex · LED Ready · Weatherproof', '2–3 days', '/assets/aistudio/Backlit_Glow_Sign_Flex_43d0f3d1.png', 'cover', 4800, 'per board (4×2 ft)', 1),
  ('fx-billboard', 'flex-printing', 'Outdoor Star Flex Billboards', 'Large-format UV-resistant outdoor hoardings, street banners, and rooftop brand displays.', 'Heavy Star Flex · High DPI · Eyelets', '1–2 days', '/assets/aistudio/Star_Flex_Banner_Billboard_at_Dusk_a482b39a.png', 'cover', 3600, 'per banner (10×4 ft)', 2),
  ('fx-rollup-standee', 'flex-printing', 'Roll-Up Standees', 'Retractable aluminum roll-up banners with carry bag for seminars, expos, and showrooms.', '2.5×6 ft / 3×6 ft · Non-Curl Vinyl', 'Same day – 1 day', '/src/assets/images/prod_rollup.jpg', 'cover', 3800, 'per standee', 3),
  ('fx-x-standee', 'flex-printing', 'X-Frame Display Standees', 'Lightweight promotional X-standees perfect for retail stores, banks, and university events.', '2×5 ft / 2.5×6 ft · Lightweight Frame', '1 day', '/src/assets/images/prod_xstandee.jpg', 'cover', 2200, 'per standee', 4),
  ('fx-shopboard', 'flex-printing', 'Shop Facade Flex Banners', 'Durable fascia banners tailored to exact shopfront measurements with crisp color output.', 'Custom Width × Height · Reinforced Edges', '1–2 days', '/src/assets/images/prod_shopboard.jpg', 'cover', 2900, 'per banner (8×3 ft)', 5),
  ('fx-fascia-gold-board', 'flex-printing', '3D Gold Shop Front Fascia Board', 'Premium illuminated navy storefront fascia signage with raised gold 3D acrylic lettering.', 'Acrylic + LED · Iron / Aluminum Frame', '3–5 days', '/assets/aistudio/image_12fbfde2.png', 'contain', 6500, 'per board (custom)', 6),
  ('fx-china-flex', 'flex-printing', 'China Flex Banner', 'High-value indoor and outdoor promo flex banners with bright eco-solvent color clarity.', '240–280 GSM · Matte or Gloss', 'Same day', '/assets/aistudio/image_1e0de5f2.png', 'contain', 2400, 'per banner (8×3 ft)', 7),
  ('fx-travel-rollup', 'flex-printing', 'X-Standee & Event Roll-Up Banner', 'Custom full-bleed exhibition and agency roll-up displays mounted on sturdy aluminum frames.', '3×6 ft · Non-Curl Flex · Carry Bag', '1 day', '/assets/aistudio/image_cdd1cb32.png', 'contain', 3900, 'per standee', 8),
  ('fx-vinyl-wrap', 'flex-printing', 'Eco-Solvent Vinyl & Glass Display', 'Sharp adhesive vinyl printing for showroom glass fronts, event panels, and outdoor boards.', 'Weatherproof Vinyl · High DPI', '1–2 days', '/src/assets/images/card_flex_closeup.jpg', 'cover', 2800, 'per banner (6×3 ft)', 9),
  ('pp-invoice-books', 'printing-press', 'Invoice & Bill Books (NCR)', 'Numbered, perforated duplicate and triplicate receipt pads with custom business branding.', 'Carbonless NCR · Sequential Numbering', '3–4 days', '/src/assets/images/prod_pp_invoice.jpg', 'cover', 2600, 'per 5 books', 1),
  ('pp-packaging-boxes', 'printing-press', 'Custom Packaging Boxes', 'Printed folding cartons and retail boxes tailored for garments, bakery, pharma, and gifts.', '300–400gsm Card / Corrugated · Die-Cut', '5–7 days', '/src/assets/images/prod_pp_boxes.jpg', 'cover', 4500, 'per 50 boxes', 2),
  ('pp-envelopes', 'printing-press', 'Printed Envelopes & Letterheads', 'Coordinated office stationery sets that keep every invoice and letter unmistakably branded.', '100gsm Offset Paper · Custom Sizes', '2–3 days', '/src/assets/images/prod_pp_envelopes.jpg', 'cover', 2200, 'per 100 sets', 3),
  ('pp-calendars', 'printing-press', 'Corporate Wall & Desk Calendars', 'Spiral-bound annual calendars printed with your logo and contact details for year-round recall.', 'Wire-O Bound · 170–250gsm Art Card', '4–6 days', '/src/assets/images/prod_pp_calendar.jpg', 'cover', 3500, 'per 10 calendars', 4),
  ('pp-flyers', 'printing-press', 'Bulk Promotional Flyers', 'Economical high-run A5 and A4 offset flyers for product launches, sales, and door drops.', '115–150gsm Art Paper · Bulk Quantities', '2–3 days', '/src/assets/images/card_flyers.jpg', 'cover', 2100, 'per 500 flyers', 5),
  ('pp-offset-commercial', 'printing-press', 'Commercial Bulk Offset Runs', 'High-volume Heidelberg-class offset runs for mills, schools, distributors, and retail chains.', 'Custom Stock · Pantone / CMYK Match', '3–6 days', '/src/assets/images/printing_press_shop_1798452404647.jpg', 'cover', 5500, 'per 1,000 sheets', 6),
  ('pen-bulk-promo', 'printed-pens', 'Bulk Promotional Printed Pens', 'Cost-effective custom branded ballpoint pens printed cleanly with your company name and number.', 'Blue / Black Ink · 1–2 Color Logo Print', '2–3 days', '/src/assets/images/printed_pens_bulk_1798546735243.jpg', 'cover', 3200, 'per 50 pens', 1),
  ('pen-stylus', 'printed-pens', 'Metal Stylus Touch Pens', 'Dual-purpose aluminum barrel pens with capacitive stylus tip and precision laser engraving.', 'Metal Barrel · Laser Engraved · Stylus Tip', '3–4 days', '/src/assets/images/printed_pens_stylus_1798546734447.jpg', 'cover', 4200, 'per 25 pens', 2),
  ('pen-gift-box', 'printed-pens', 'Executive Pen Gift Boxes', 'Premium boxed corporate gift pens personalized for clients, managers, and event guests.', 'Hard Gift Box · Engraved Pen · Custom Sleeve', '3–5 days', '/src/assets/images/printed_pens_giftbox_1798546695770.jpg', 'cover', 2800, 'per 10 gift boxes', 3),
  ('sc-ruled-copies', 'school-copies', 'Custom Ruled School Copies', 'Smooth-writing student notebooks customized with your school name, crest, and class details.', '60–70gsm Paper · Ruled / Urdu / Math', '5–7 days', '/src/assets/images/school_copies_ruled_1798546734998.jpg', 'cover', 4200, 'per 50 copies', 1),
  ('sc-registers', 'school-copies', 'Hardcover Student Registers', 'Durable stitched and hardcover registers built to last the entire academic year.', '160–300 Pages · Laminated Hard Cover', '6–8 days', '/src/assets/images/school_copies_registers_1798546696082.jpg', 'cover', 3800, 'per 20 registers', 2),
  ('sc-bundles', 'school-copies', 'Annual School Copy Bundles', 'Bulk shrink-wrapped notebook sets organized by grade for convenient session distribution.', 'Custom Page Counts · Wholesale Rates', '6–8 days', '/src/assets/images/school_copies_bundle_1798546774104.jpg', 'cover', 5400, 'per 10 bundles', 3),
  ('sc-stack', 'school-copies', 'Custom Subject Stacks', 'Color-coded subject notebooks making organization effortless for primary and senior students.', 'Center-Pin / Section Sewn · Color Covers', '5–7 days', '/src/assets/images/school_copies_stack_1798546734532.jpg', 'cover', 4000, 'per 50 copies', 4),
  ('pk-rigid-boxes', 'packaging', 'Rigid Gift & Magnetic Boxes', 'Luxury keepsake rigid boxes with custom embossing, foil stamping, and magnetic lid closures.', 'Hardboard · Velvet / Matte · Foil Crest', '5–7 days', '/src/assets/images/custom_packaging_boxes_1798806593315.jpg', 'cover', 5200, 'per 25 boxes', 1),
  ('pk-retail-cartons', 'packaging', 'Retail Folding Cartons', 'Sharp full-color folding boxes tailored for cosmetics, garments, bakery items, and electronics.', '300–400gsm Art Card · Laminated', '4–6 days', '/src/assets/images/product_packaging_boxes_1798460834847.jpg', 'cover', 4500, 'per 50 cartons', 2),
  ('pk-diecut-boxes', 'packaging', 'Custom Die-Cut Product Boxes', 'Brand-matched kraft and white corrugated mailers built to protect orders during delivery.', 'Kraft / Corrugated · Custom Size', '5–7 days', '/src/assets/images/prod_pp_boxes.jpg', 'cover', 4800, 'per 50 boxes', 3),
  ('pk-tags-sleeves', 'packaging', 'Sleeves, Tags & Brand Labels', 'Coordinated belly bands, hang tags, and packaging seals that complete your unboxing look.', '350gsm Card / Vinyl · Die-Cut', '3–4 days', '/src/assets/images/card_labels_tags.jpg', 'cover', 1850, 'per 100 sets', 4)
ON CONFLICT (id) DO UPDATE SET service_id = EXCLUDED.service_id, name = EXCLUDED.name, description = EXCLUDED.description, spec = EXCLUDED.spec, turnaround = EXCLUDED.turnaround, image = EXCLUDED.image, image_fit = EXCLUDED.image_fit, price_pkr = EXCLUDED.price_pkr, unit_label = EXCLUDED.unit_label, sort_order = EXCLUDED.sort_order;

-- 5. PRODUCTS (12 rows)
INSERT INTO products (id, title, subtitle, category, image, specs, price_pkr, unit_label, in_stock, variants, sort_order) VALUES
  ('prod-business-cards', 'Gold Foil Business Cards', 'Visiting Cards', 'Cards & Invites', '/src/assets/images/product_gold_foil_cards_1798460834101.jpg', '400gsm velvet card with metallic gold foil logo finish', 2800, 'per pack of 100', TRUE, '["100 Cards","250 Cards","500 Cards","1000 Cards"]'::jsonb, 1),
  ('prod-wedding-box', 'Luxury Wedding Box', 'Wedding Cards', 'Cards & Invites', '/src/assets/images/product_wedding_box_1798460836187.jpg', 'Rigid keepsake box with gold crest and custom event inserts', 3500, 'per 10 boxes', TRUE, '["10 Boxes","50 Boxes","100 Boxes","250 Boxes"]'::jsonb, 2),
  ('prod-rollup-standee', 'Roll-Up Standee', 'Flex & Display', 'Display & Flex', '/src/assets/images/product_roll_up_standee_1798460834095.jpg', 'Non-curl vinyl banner with aluminum base & carry bag', 3800, 'per standee', TRUE, '["2.5×6 ft","3×6 ft","3×6 ft Heavy Base"]'::jsonb, 3),
  ('prod-menu-catalog', 'Menu & Catalog Books', 'Brochures', 'Stationery', '/src/assets/images/product_menu_catalog_1798460834029.jpg', 'Vibrant full-color laminated menus and bound company profiles', 1950, 'per 10 books', TRUE, '["10 Books (A4)","25 Books (A4)","50 Books (A5)"]'::jsonb, 4),
  ('prod-clear-labels', 'Clear Vinyl Labels', 'Stickers', 'Stickers & Labels', '/src/assets/images/product_clear_labels_1798460834327.jpg', 'Waterproof die-cut stickers for bottles, jars, and retail boxes', 1400, 'per 100 labels', TRUE, '["100 pcs (2 in)","250 pcs (2 in)","500 pcs (3 in)"]'::jsonb, 5),
  ('prod-packaging-boxes', 'Custom Packaging Boxes', 'Printing Press', 'Packaging', '/src/assets/images/product_packaging_boxes_1798460834847.jpg', 'Full-color printed folding cartons & retail mailer boxes', 4500, 'per 50 boxes', TRUE, '["50 Mailer Boxes","100 Retail Cartons","250 Cartons"]'::jsonb, 6),
  ('prod-printed-pens', 'Custom Printed Pens', 'Corporate Gifts', 'Merch & Gifts', '/src/assets/images/printed_pens_hero_1798546696030.jpg', 'Logo-printed ballpoint, stylus, and boxed gift pens in bulk', 3200, 'per 50 pens', TRUE, '["50 Plastic Pens","100 Plastic Pens","25 Metal Engraved"]'::jsonb, 7),
  ('prod-school-copies', 'Custom School Copies', 'Academic Supplies', 'Stationery', '/src/assets/images/school_copies_registers_1798546696082.jpg', 'Branded ruled notebooks, registers, and wholesale school bundles', 4200, 'per 50 copies', TRUE, '["50 Copies (120 pg)","100 Copies (120 pg)","50 Registers"]'::jsonb, 8),
  ('prod-rigid-gift-box', 'Rigid Magnetic Gift Boxes', 'Luxury Packaging', 'Packaging', '/src/assets/images/custom_packaging_boxes_1798806593315.jpg', 'Hardboard magnetic lid boxes with foil crest & shopping bags', 5200, 'per 25 boxes', TRUE, '["25 Boxes (Small)","25 Boxes (Large)","50 Boxes Mixed"]'::jsonb, 9),
  ('prod-custom-apparel', 'Printed T-Shirts & Tote Bags', 'Custom Apparel', 'Merch & Gifts', '/src/assets/images/custom_apparel_totes_1798806590392.jpg', 'Screen-printed cotton tees, canvas tote bags & embroidered caps', 4800, 'per 10 pcs', TRUE, '["10 Cotton Tees","10 Canvas Totes","10 Embroidered Caps"]'::jsonb, 10),
  ('prod-custom-mugs', 'Custom Mugs & Steel Bottles', 'Branded Drinkware', 'Merch & Gifts', '/src/assets/images/custom_mugs_merch_1798806590916.jpg', 'Sublimated logo coffee mugs, steel bottles & acrylic keychains', 2900, 'per 6 pcs', TRUE, '["6 Ceramic Mugs","12 Ceramic Mugs","6 Steel Bottles"]'::jsonb, 11),
  ('prod-bill-books', 'NCR Bill & Invoice Books', 'Office Stationery', 'Stationery', '/src/assets/images/prod_pp_invoice.jpg', 'Sequentially numbered carbonless receipt pads with custom logo', 2600, 'per 5 books', TRUE, '["5 Duplicate Books","10 Duplicate Books","10 Triplicate"]'::jsonb, 12)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, category = EXCLUDED.category, image = EXCLUDED.image, specs = EXCLUDED.specs, price_pkr = EXCLUDED.price_pkr, unit_label = EXCLUDED.unit_label, in_stock = EXCLUDED.in_stock, variants = EXCLUDED.variants, sort_order = EXCLUDED.sort_order;

-- 6. PORTFOLIO ITEMS (12 rows)
INSERT INTO portfolio_items (id, title, category, image, client, sort_order) VALUES
  ('port-1', 'Backlit Glow Signboard', 'Flex Printing', '/assets/aistudio/Backlit_Glow_Sign_Flex_43d0f3d1.png', 'D Ground Retail Plaza', 1),
  ('port-2', 'Dusk Star Flex Billboard', 'Flex Printing', '/assets/aistudio/Star_Flex_Banner_Billboard_at_Dusk_a482b39a.png', 'Chenab Commercial Group', 2),
  ('port-3', 'Gold Foil Executive Cards', 'Business Cards', '/src/assets/images/prod_bc_gold.jpg', 'Tariq Textile Exports', 3),
  ('port-4', 'Matte Black Spot-UV Cards', 'Business Cards', '/src/assets/images/prod_bc_black.jpg', 'Prime Architects Faisalabad', 4),
  ('port-5', 'Royal Boxed Shadi Card', 'Wedding Cards', '/src/assets/images/prod_wc_box.jpg', 'Private Family Event', 5),
  ('port-6', 'Floral Envelope Invitation Set', 'Wedding Cards', '/src/assets/images/prod_wc_env.jpg', 'Malik Family Celebration', 6),
  ('port-7', 'Product Catalog & Lookbook', 'Others', '/src/assets/images/prod_br_catalog.jpg', 'Kohinoor Home Linens', 7),
  ('port-8', 'Custom Die-Cut Packaging', 'Others', '/src/assets/images/product_packaging_boxes_1798460834847.jpg', 'Lyallpur Sweets & Bakers', 8),
  ('port-9', 'Waterproof Jar Labels', 'Others', '/src/assets/images/prod_st_jars.jpg', 'Organic Harvest Organics', 9),
  ('port-10', 'Roll-Up Exhibition Standee', 'Flex Printing', '/src/assets/images/prod_rollup.jpg', 'Faisalabad Expo Center', 10),
  ('port-11', 'Engraved Stylus Gift Pens', 'Others', '/src/assets/images/printed_pens_giftbox_1798546695770.jpg', 'City Business Forum', 11),
  ('port-12', 'Branded School Copy Series', 'Others', '/src/assets/images/school_copies_bundle_1798546774104.jpg', 'Crescent Public Academy', 12)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, category = EXCLUDED.category, image = EXCLUDED.image, client = EXCLUDED.client, sort_order = EXCLUDED.sort_order;

-- 7. BLOG POSTS (6 rows)
INSERT INTO blog_posts (id, title, excerpt, category, post_date, read_time, author, image, content) VALUES
  ('choose-business-card-finish', 'Matte vs. Gold Foil: Choosing the Right Business Card Finish', 'Learn how card weight, soft-touch lamination, and metallic foil shape first impressions when handing over your card.', 'Business Cards', 'March 12, 2026', '4 min read', 'Al Harm Printers Team', '/src/assets/images/business_cards_1798452404008.jpg', '["Your business card is often the only physical reminder a client keeps after a meeting. Choosing the right paper weight and coating instantly signals the quality of your brand.","For classic corporate and consulting firms, 350gsm matte-laminated cards offer a clean, glare-free look that stays easy to write notes on. For luxury retail, real estate, and executive founders, upgrading to 400gsm velvet card with spot UV or gold foil makes your logo stand out under any light.","Visit our Press Market shop in Faisalabad to feel actual printed samples before placing your bulk order."]'::jsonb),
  ('outdoor-flex-durability-guide', 'Star Flex vs. Backlit Vinyl: Best Outdoor Signage for Faisalabad', 'Sun, heat, and monsoon rain test every signboard. Here is how to pick flex materials that stay sharp longer.', 'Flex Printing', 'March 4, 2026', '5 min read', 'Al Harm Printers Team', '/assets/aistudio/Star_Flex_Banner_Billboard_at_Dusk_a482b39a.png', '["Faisalabad’s intense summer sun can fade low-grade banners within weeks. Heavyweight star flex printed with UV-resistant eco-solvent inks holds deep blacks and bold brand colors far longer.","If your shop remains busy after sunset, backlit panaflex with internal LED strips ensures effortless visibility from across the bazaar road.","Always reinforce outer edges with clean hemming and rust-free metal eyelets so wind loads do not tear the corners."]'::jsonb),
  ('wedding-card-trends-2026', 'Modern Wedding Invitation Trends: Boxes, Wax Seals & Foil', 'Explore the most requested wedding card formats for Nikah, Barat, and Valima celebrations this season.', 'Wedding Cards', 'February 22, 2026', '4 min read', 'Al Harm Printers Team', '/src/assets/images/wedding_cards_1798452405052.jpg', '["Couples today favor keepsake designs that guests actually keep on display. Rigid invitation boxes paired with soft velvet linings, metallic Urdu calligraphy, and custom wax seals lead the season.","To keep timelines stress-free, finalize your wording and guest count 3–4 weeks before distribution so we can prepare a physical proof prior to full production."]'::jsonb),
  ('custom-stickers-packaging', 'How Waterproof Stickers Elevate Small Business Packaging', 'Turn plain boxes, jars, and bottles into shelf-ready branded products without expensive custom tooling.', 'Stickers', 'February 10, 2026', '3 min read', 'Al Harm Printers Team', '/src/assets/images/card_stickers.jpg', '["If you sell homemade skincare, bakery treats, or apparel, waterproof die-cut vinyl stickers let you launch professional packaging in small batches.","Clear vinyl labels create a seamless “no-label” look on glass jars and bottles, while matte white vinyl keeps barcodes and ingredient tables super crisp."]'::jsonb),
  ('promotional-pens-branding', 'Why Custom Printed Pens Still Deliver High Brand Recall', 'Affordable corporate giveaways that keep your business name and phone number in customers’ hands daily.', 'Corporate Gifts', 'January 28, 2026', '3 min read', 'Al Harm Printers Team', '/src/assets/images/printed_pens_hero_1798546696030.jpg', '["Unlike flyers that get discarded within minutes, a smooth-writing branded pen stays on desks, inside pockets, and at reception counters for months.","Choose bold pad-printed plastic pens for mass trade shows, or engraved metal stylus pens inside hard gift boxes for valued clients and seminars."]'::jsonb),
  ('custom-school-copies-planning', 'Planning Custom School Copies Before the New Academic Session', 'Save money and ensure on-time delivery by ordering branded notebooks and registers ahead of peak season.', 'School Supplies', 'January 15, 2026', '4 min read', 'Al Harm Printers Team', '/src/assets/images/school_copies_registers_1798546696082.jpg', '["Ordering custom-branded school copies 3–4 weeks ahead of the session opening lets you lock in wholesale paper rates and avoid last-minute shortages.","Specify page count, ruling style (broad, narrow, Urdu, or math grid), and cover lamination early so every grade receives consistent, durable notebooks."]'::jsonb)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, excerpt = EXCLUDED.excerpt, category = EXCLUDED.category, post_date = EXCLUDED.post_date, read_time = EXCLUDED.read_time, author = EXCLUDED.author, image = EXCLUDED.image, content = EXCLUDED.content;

-- 8. REVIEWS (4 rows)
INSERT INTO reviews (id, name, meta, rating, time_ago, is_new, text, avatar, initials, likes, source) VALUES
  ('rev-1', 'Muhammad Usman', 'Local Guide · 18 reviews', 5, '2 weeks ago', TRUE, 'Got our gold foil business cards and shopfront backlit board printed from Al Harm Printers. Color accuracy was spot-on and delivered right on the promised day!', NULL, 'MU', 12, 'seed'),
  ('rev-2', 'Ayesha Siddiqui', '7 reviews', 5, '1 month ago', TRUE, 'We ordered 300 boxed wedding invitations with custom Urdu calligraphy. Every single card was spotless and the guests loved the velvet box finish.', NULL, 'AS', 9, 'seed'),
  ('rev-3', 'Bilal Ahmed', '12 reviews', 5, '2 months ago', FALSE, 'Best press in Aminpur Bazar for bulk brochures, NCR bill books, and custom stickers. Very cooperative staff and fair pricing.', NULL, 'BA', 7, 'seed'),
  ('rev-4', 'Sana Tariq', '5 reviews', 5, '3 months ago', FALSE, 'Ordered custom printed school copies and logo pens for our academy session. Paper quality and binding exceeded our expectations.', NULL, 'ST', 6, 'seed')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, meta = EXCLUDED.meta, rating = EXCLUDED.rating, time_ago = EXCLUDED.time_ago, is_new = EXCLUDED.is_new, text = EXCLUDED.text, avatar = EXCLUDED.avatar, initials = EXCLUDED.initials, likes = EXCLUDED.likes;

-- 9. ROW LEVEL SECURITY (RLS) & ADMIN AUTHORIZATION
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users a
    WHERE a.role = 'admin'
      AND (LOWER(a.email) = LOWER(COALESCE(auth.jwt() ->> 'email', '')) OR a.id = COALESCE(auth.uid()::text, ''))
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

ALTER TABLE admin_users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings        ENABLE ROW LEVEL SECURITY;
ALTER TABLE services             ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_sub_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE products             ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders               ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items          ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts           ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews              ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_sections      ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS admin_users_self_read ON admin_users;
CREATE POLICY admin_users_self_read ON admin_users FOR SELECT TO authenticated
  USING (LOWER(email) = LOWER(COALESCE(auth.jwt() ->> 'email', '')) OR id = COALESCE(auth.uid()::text, ''));

DROP POLICY IF EXISTS site_settings_read ON site_settings;
CREATE POLICY site_settings_read ON site_settings FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS site_settings_admin ON site_settings;
CREATE POLICY site_settings_admin ON site_settings FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS services_read ON services;
CREATE POLICY services_read ON services FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS services_admin ON services;
CREATE POLICY services_admin ON services FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS sub_products_read ON service_sub_products;
CREATE POLICY sub_products_read ON service_sub_products FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS sub_products_admin ON service_sub_products;
CREATE POLICY sub_products_admin ON service_sub_products FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS products_read ON products;
CREATE POLICY products_read ON products FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS products_admin ON products;
CREATE POLICY products_admin ON products FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS portfolio_read ON portfolio_items;
CREATE POLICY portfolio_read ON portfolio_items FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS portfolio_admin ON portfolio_items;
CREATE POLICY portfolio_admin ON portfolio_items FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS blog_read ON blog_posts;
CREATE POLICY blog_read ON blog_posts FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS blog_admin ON blog_posts;
CREATE POLICY blog_admin ON blog_posts FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS custom_sections_read ON custom_sections;
CREATE POLICY custom_sections_read ON custom_sections FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS custom_sections_admin ON custom_sections;
CREATE POLICY custom_sections_admin ON custom_sections FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS reviews_read ON reviews;
CREATE POLICY reviews_read ON reviews FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS reviews_public_insert ON reviews;
CREATE POLICY reviews_public_insert ON reviews FOR INSERT TO anon, authenticated
  WITH CHECK (source = 'customer' AND rating BETWEEN 1 AND 5 AND char_length(trim(name)) BETWEEN 2 AND 80 AND char_length(trim(text)) BETWEEN 5 AND 1000);
DROP POLICY IF EXISTS reviews_admin_manage ON reviews;
CREATE POLICY reviews_admin_manage ON reviews FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS orders_public_insert ON orders;
CREATE POLICY orders_public_insert ON orders FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'pending' AND subtotal_pkr >= 0 AND delivery_fee >= 0 AND total_pkr = subtotal_pkr + delivery_fee);
DROP POLICY IF EXISTS orders_admin_manage ON orders;
CREATE POLICY orders_admin_manage ON orders FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS order_items_public_insert ON order_items;
CREATE POLICY order_items_public_insert ON order_items FOR INSERT TO anon, authenticated
  WITH CHECK (price_pkr >= 0 AND quantity > 0 AND quantity <= 500 AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.status = 'pending'));
DROP POLICY IF EXISTS order_items_admin_manage ON order_items;
CREATE POLICY order_items_admin_manage ON order_items FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 10. GRANT ADMIN ROLE (run AFTER creating your user in Supabase Authentication -> Users)
-- INSERT INTO public.admin_users (id, email, password_hash, role)
-- VALUES ('adm-1', 'YOUR_ADMIN_EMAIL', 'supabase-auth', 'admin')
-- ON CONFLICT (email) DO UPDATE SET role = 'admin';

COMMIT;

-- Refresh PostgREST schema cache so API sees all new tables immediately
NOTIFY pgrst, 'reload schema';
