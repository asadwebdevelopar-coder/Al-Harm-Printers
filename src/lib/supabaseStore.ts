import {
  BlogPost,
  CustomSectionItem,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  PageRoute,
  PortfolioItem,
  ProductItem,
  ReviewItem,
  ServiceItem,
  ServiceSubProduct,
  SiteContent,
} from '../types';
import { getSubProductPrice } from '../data/servicePricing';
import { supabase } from './supabase';

const VALID_PAGES = new Set<string>([
  'home',
  'services',
  'products',
  'custom-printing',
  'portfolio',
  'blog',
  'about',
  'reviews',
  'contact',
]);

function isSafeImageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return true;
  return false;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === 'string');
}

function initialsFromName(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export type AdminCheckResult = 'admin' | 'missing-table' | 'denied';

let supabaseSchemaState: 'unknown' | 'ready' | 'missing' = 'unknown';

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    /could not find the table|relation .* does not exist/i.test(err.message ?? '')
  );
}

export function resetSupabaseSchemaCache(): void {
  supabaseSchemaState = 'unknown';
}

export async function verifySupabaseAdmin(email: string): Promise<AdminCheckResult> {
  if (!supabase) return 'missing-table';
  const normalized = email.trim().toLowerCase();
  const { data, error } = await supabase
    .from('admin_users')
    .select('id, email, role')
    .eq('role', 'admin')
    .ilike('email', normalized)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      supabaseSchemaState = 'missing';
      return 'missing-table';
    }
    // If RLS prevents anonymous/self lookup mismatch, treat as denied.
    return 'denied';
  }
  supabaseSchemaState = 'ready';
  return data && data.role === 'admin' ? 'admin' : 'denied';
}

export async function fetchSiteContentFromSupabase(): Promise<SiteContent | null> {
  if (!supabase || supabaseSchemaState === 'missing') return null;

  // Quick probe first when schema state is unknown to avoid 8 parallel 404s.
  if (supabaseSchemaState === 'unknown') {
    const probe = await supabase
      .from('site_settings')
      .select('id')
      .eq('id', 'default')
      .maybeSingle();
    if (probe.error) {
      if (isMissingTableError(probe.error)) {
        supabaseSchemaState = 'missing';
      }
      return null;
    }
    supabaseSchemaState = 'ready';
  }

  const [
    settingsRes,
    servicesRes,
    subsRes,
    productsRes,
    portfolioRes,
    blogRes,
    reviewsRes,
    sectionsRes,
  ] = await Promise.all([
    supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
    supabase.from('services').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('service_sub_products')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase.from('products').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('portfolio_items')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase.from('blog_posts').select('*').order('created_at', { ascending: true }),
    supabase.from('reviews').select('*').order('created_at', { ascending: false }),
    supabase
      .from('custom_sections')
      .select('*')
      .order('sort_order', { ascending: true }),
  ]);

  if (settingsRes.error || servicesRes.error || productsRes.error) {
    return null;
  }

  const settings = settingsRes.data;
  if (!settings) {
    return null;
  }

  const subsByService = new Map<string, ServiceSubProduct[]>();
  for (const row of subsRes.data ?? []) {
    const sub: ServiceSubProduct = {
      id: String(row.id),
      name: String(row.name ?? ''),
      description: String(row.description ?? ''),
      spec: String(row.spec ?? ''),
      turnaround: String(row.turnaround ?? ''),
      image: String(row.image ?? ''),
      imageFit: row.image_fit === 'contain' ? 'contain' : 'cover',
      price: typeof row.price_pkr === 'number' ? row.price_pkr : undefined,
      unitLabel: row.unit_label ? String(row.unit_label) : undefined,
    };
    const key = String(row.service_id);
    const list = subsByService.get(key) ?? [];
    list.push(sub);
    subsByService.set(key, list);
  }

  const services: ServiceItem[] = (servicesRes.data ?? []).map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    image: String(row.image ?? ''),
    details: asStringArray(row.details),
    turnaround: String(row.turnaround ?? ''),
    showOnHome: row.show_on_home !== false,
    subProducts: subsByService.get(String(row.id)) ?? [],
  }));

  const products: ProductItem[] = (productsRes.data ?? []).map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ''),
    subtitle: String(row.subtitle ?? ''),
    category: row.category ? String(row.category) : undefined,
    image: String(row.image ?? ''),
    specs: String(row.specs ?? ''),
    price: typeof row.price_pkr === 'number' ? row.price_pkr : undefined,
    unitLabel: row.unit_label ? String(row.unit_label) : undefined,
    inStock: row.in_stock !== false,
    variants: asStringArray(row.variants),
  }));

  const portfolio: PortfolioItem[] = (portfolioRes.data ?? []).map((row) => {
    const cat = String(row.category ?? 'Others');
    const validCat: PortfolioItem['category'] =
      cat === 'Flex Printing' ||
      cat === 'Business Cards' ||
      cat === 'Wedding Cards'
        ? cat
        : 'Others';
    return {
      id: String(row.id),
      title: String(row.title ?? ''),
      category: validCat,
      image: String(row.image ?? ''),
      client: String(row.client ?? ''),
    };
  });

  const blogPosts: BlogPost[] = (blogRes.data ?? []).map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ''),
    excerpt: String(row.excerpt ?? ''),
    category: String(row.category ?? ''),
    date: String(row.post_date ?? ''),
    readTime: String(row.read_time ?? ''),
    author: String(row.author ?? ''),
    image: String(row.image ?? ''),
    content: asStringArray(row.content),
  }));

  const reviews: ReviewItem[] = (reviewsRes.data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name ?? ''),
    meta: String(row.meta ?? 'Customer'),
    rating: Math.max(1, Math.min(5, Number(row.rating) || 5)),
    timeAgo: String(row.time_ago ?? 'Just now'),
    isNew: Boolean(row.is_new),
    text: String(row.text ?? ''),
    avatar: row.avatar ? String(row.avatar) : undefined,
    initials: String(row.initials ?? initialsFromName(String(row.name ?? 'CU'))),
    likes: typeof row.likes === 'number' ? row.likes : 0,
  }));

  const customSections: CustomSectionItem[] = (sectionsRes.data ?? []).map(
    (row) => {
      const target = row.button_target ? String(row.button_target) : undefined;
      const theme = String(row.theme ?? 'light');
      return {
        id: String(row.id),
        title: String(row.title ?? ''),
        subtitle: String(row.subtitle ?? ''),
        body: String(row.body ?? ''),
        image: row.image ? String(row.image) : undefined,
        buttonLabel: row.button_label ? String(row.button_label) : undefined,
        buttonTarget:
          target && VALID_PAGES.has(target) ? (target as PageRoute) : undefined,
        theme: theme === 'dark' || theme === 'tinted' ? theme : 'light',
        enabled: row.enabled !== false,
      };
    }
  );

  const heroObj =
    settings.hero_data && typeof settings.hero_data === 'object'
      ? (settings.hero_data as SiteContent['hero'])
      : ({} as SiteContent['hero']);

  return {
    brand: {
      name: String(settings.brand_name ?? ''),
      tagline: String(settings.tagline ?? ''),
      phone: String(settings.phone ?? ''),
      phoneHref: String(settings.phone_href ?? ''),
      whatsappHref: String(settings.whatsapp_href ?? ''),
      email: String(settings.email ?? ''),
      emailHref: String(settings.email_href ?? ''),
      address: String(settings.address ?? ''),
      copyright: String(settings.copyright_text ?? ''),
    },
    hero: heroObj,
    whyChoosePoints: asStringArray(settings.why_choose_points),
    aboutHighlights: asStringArray(settings.about_highlights),
    services,
    products,
    portfolio,
    blogPosts,
    reviews,
    customSections,
  };
}

async function deleteRemovedIds(table: string, keepIds: string[]): Promise<void> {
  if (!supabase) return;
  const { data, error } = await supabase.from(table).select('id');
  if (error || !Array.isArray(data)) return;
  const keep = new Set(keepIds);
  const toDelete = data
    .map((r) => String(r.id))
    .filter((id) => !keep.has(id));
  if (toDelete.length > 0) {
    const { error: delErr } = await supabase.from(table).delete().in('id', toDelete);
    if (delErr) throw new Error(delErr.message);
  }
}

export async function saveSiteContentToSupabase(
  content: SiteContent
): Promise<SiteContent> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { error: settingsErr } = await supabase.from('site_settings').upsert(
    {
      id: 'default',
      brand_name: content.brand.name,
      tagline: content.brand.tagline,
      phone: content.brand.phone,
      phone_href: content.brand.phoneHref,
      whatsapp_href: content.brand.whatsappHref,
      email: content.brand.email,
      email_href: content.brand.emailHref,
      address: content.brand.address,
      copyright_text: content.brand.copyright,
      hero_data: content.hero,
      why_choose_points: content.whyChoosePoints,
      about_highlights: content.aboutHighlights,
    },
    { onConflict: 'id' }
  );
  if (settingsErr) throw new Error(settingsErr.message);

  // Services
  const serviceRows = content.services.map((s, idx) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    image: isSafeImageUrl(s.image) ? s.image : '',
    details: s.details,
    turnaround: s.turnaround,
    show_on_home: s.showOnHome !== false,
    sort_order: idx + 1,
  }));
  if (serviceRows.length > 0) {
    const { error } = await supabase
      .from('services')
      .upsert(serviceRows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }

  // Service sub-products
  const subRows = content.services.flatMap((s) =>
    s.subProducts.map((sub, idx) => {
      const priceInfo = getSubProductPrice(sub);
      return {
        id: sub.id,
        service_id: s.id,
        name: sub.name,
        description: sub.description,
        spec: sub.spec,
        turnaround: sub.turnaround,
        image: isSafeImageUrl(sub.image) ? sub.image : '',
        image_fit: sub.imageFit === 'contain' ? 'contain' : 'cover',
        price_pkr: priceInfo.price,
        unit_label: priceInfo.unitLabel,
        sort_order: idx + 1,
      };
    })
  );
  if (subRows.length > 0) {
    const { error } = await supabase
      .from('service_sub_products')
      .upsert(subRows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  await deleteRemovedIds(
    'service_sub_products',
    subRows.map((r) => r.id)
  );
  await deleteRemovedIds(
    'services',
    serviceRows.map((r) => r.id)
  );

  // Products
  const productRows = content.products.map((p, idx) => ({
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category || 'General',
    image: isSafeImageUrl(p.image) ? p.image : '',
    specs: p.specs,
    price_pkr:
      typeof p.price === 'number' && p.price >= 0 ? Math.round(p.price) : 0,
    unit_label: p.unitLabel || null,
    in_stock: p.inStock !== false,
    variants: Array.isArray(p.variants) ? p.variants : [],
    sort_order: idx + 1,
  }));
  if (productRows.length > 0) {
    const { error } = await supabase
      .from('products')
      .upsert(productRows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  await deleteRemovedIds(
    'products',
    productRows.map((r) => r.id)
  );

  // Portfolio
  const portfolioRows = content.portfolio.map((item, idx) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    image: isSafeImageUrl(item.image) ? item.image : '',
    client: item.client,
    sort_order: idx + 1,
  }));
  if (portfolioRows.length > 0) {
    const { error } = await supabase
      .from('portfolio_items')
      .upsert(portfolioRows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  await deleteRemovedIds(
    'portfolio_items',
    portfolioRows.map((r) => r.id)
  );

  // Blog posts
  const blogRows = content.blogPosts.map((post) => ({
    id: post.id,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    post_date: post.date,
    read_time: post.readTime,
    author: post.author,
    image: isSafeImageUrl(post.image) ? post.image : '',
    content: Array.isArray(post.content) ? post.content : [],
  }));
  if (blogRows.length > 0) {
    const { error } = await supabase
      .from('blog_posts')
      .upsert(blogRows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  await deleteRemovedIds(
    'blog_posts',
    blogRows.map((r) => r.id)
  );

  // Reviews
  const reviewRows = content.reviews.map((r) => ({
    id: r.id,
    name: r.name,
    meta: r.meta || 'Customer',
    rating: Math.max(1, Math.min(5, Math.round(r.rating || 5))),
    time_ago: r.timeAgo || 'Just now',
    is_new: Boolean(r.isNew),
    text: r.text,
    avatar: r.avatar && isSafeImageUrl(r.avatar) ? r.avatar : null,
    initials: r.initials || initialsFromName(r.name),
    likes: typeof r.likes === 'number' && r.likes >= 0 ? Math.round(r.likes) : 0,
    source: r.meta?.toLowerCase().includes('customer') ? 'customer' : 'admin',
  }));
  if (reviewRows.length > 0) {
    const { error } = await supabase
      .from('reviews')
      .upsert(reviewRows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  await deleteRemovedIds(
    'reviews',
    reviewRows.map((r) => r.id)
  );

  // Custom sections
  const sectionRows = content.customSections.map((sec, idx) => ({
    id: sec.id,
    title: sec.title,
    subtitle: sec.subtitle || '',
    body: sec.body || '',
    image: sec.image && isSafeImageUrl(sec.image) ? sec.image : null,
    button_label: sec.buttonLabel || null,
    button_target: sec.buttonTarget || null,
    theme: sec.theme || 'light',
    enabled: sec.enabled !== false,
    sort_order: idx + 1,
  }));
  if (sectionRows.length > 0) {
    const { error } = await supabase
      .from('custom_sections')
      .upsert(sectionRows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  await deleteRemovedIds(
    'custom_sections',
    sectionRows.map((r) => r.id)
  );

  return content;
}

export async function submitReviewToSupabase(input: {
  name: string;
  rating: number;
  text: string;
}): Promise<ReviewItem> {
  if (!supabase || supabaseSchemaState === 'missing') {
    throw new Error('Supabase tables are not ready yet.');
  }
  const name = input.name.trim().slice(0, 80);
  const text = input.text.trim().slice(0, 1000);
  const rating = Math.max(1, Math.min(5, Math.round(input.rating || 5)));

  if (name.length < 2) throw new Error('Please enter your name.');
  if (text.length < 5) throw new Error('Please write a short review.');

  const review: ReviewItem = {
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    meta: 'Customer Review',
    rating,
    timeAgo: 'Just now',
    isNew: true,
    text,
    initials: initialsFromName(name),
    likes: 0,
  };

  const { error } = await supabase.from('reviews').insert({
    id: review.id,
    name: review.name,
    meta: review.meta,
    rating: review.rating,
    time_ago: review.timeAgo,
    is_new: true,
    text: review.text,
    initials: review.initials,
    likes: 0,
    source: 'customer',
  });
  if (error) {
    if (isMissingTableError(error)) supabaseSchemaState = 'missing';
    throw new Error(error.message);
  }
  return review;
}

export async function placeOrderToSupabase(input: {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  paymentMethod: 'cod' | 'bank-transfer';
  items: OrderLineItem[];
}): Promise<OrderRecord> {
  if (!supabase || supabaseSchemaState === 'missing') {
    throw new Error('Supabase tables are not ready yet.');
  }

  const sanitizedItems = input.items.map((item) => ({
    productId: String(item.productId),
    title: String(item.title).trim().slice(0, 120),
    variant: item.variant ? String(item.variant).trim().slice(0, 80) : undefined,
    price: Math.max(0, Math.round(Number(item.price) || 0)),
    quantity: Math.max(1, Math.min(500, Math.round(Number(item.quantity) || 1))),
    image: item.image && isSafeImageUrl(item.image) ? item.image : undefined,
  }));

  const subtotal = sanitizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = subtotal >= 5000 ? 0 : 250;
  const total = subtotal + deliveryFee;

  const orderId = `AHP-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

  const order: OrderRecord = {
    id: orderId,
    customerName: input.customerName.trim().slice(0, 100),
    phone: input.phone.trim().slice(0, 30),
    city: input.city.trim().slice(0, 60),
    address: input.address.trim().slice(0, 300),
    notes: input.notes?.trim() ? input.notes.trim().slice(0, 500) : undefined,
    paymentMethod: input.paymentMethod === 'bank-transfer' ? 'bank-transfer' : 'cod',
    items: sanitizedItems,
    subtotal,
    deliveryFee,
    total,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  // Do NOT chain .select() here because anon callers only have INSERT policy on orders.
  const { error: orderErr } = await supabase.from('orders').insert({
    id: order.id,
    customer_name: order.customerName,
    phone: order.phone,
    city: order.city,
    address: order.address,
    notes: order.notes ?? null,
    payment_method: order.paymentMethod,
    subtotal_pkr: order.subtotal,
    delivery_fee: order.deliveryFee,
    total_pkr: order.total,
    status: 'pending',
  });
  if (orderErr) throw new Error(orderErr.message);

  const { error: itemsErr } = await supabase.from('order_items').insert(
    sanitizedItems.map((i) => ({
      order_id: order.id,
      product_id: i.productId,
      title: i.title,
      variant: i.variant ?? null,
      price_pkr: i.price,
      quantity: i.quantity,
      image: i.image ?? null,
    }))
  );
  if (itemsErr) throw new Error(itemsErr.message);

  return order;
}

export async function fetchOrdersFromSupabase(): Promise<OrderRecord[]> {
  if (!supabase) return [];

  const [ordersRes, itemsRes] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('order_items').select('*'),
  ]);
  if (ordersRes.error) throw new Error(ordersRes.error.message);

  const itemsByOrder = new Map<string, OrderLineItem[]>();
  for (const row of itemsRes.data ?? []) {
    const key = String(row.order_id);
    const list = itemsByOrder.get(key) ?? [];
    list.push({
      productId: String(row.product_id),
      title: String(row.title ?? ''),
      variant: row.variant ? String(row.variant) : undefined,
      price: Number(row.price_pkr) || 0,
      quantity: Number(row.quantity) || 1,
      image: row.image ? String(row.image) : undefined,
    });
    itemsByOrder.set(key, list);
  }

  return (ordersRes.data ?? []).map((row) => ({
    id: String(row.id),
    customerName: String(row.customer_name ?? ''),
    phone: String(row.phone ?? ''),
    city: String(row.city ?? ''),
    address: String(row.address ?? ''),
    notes: row.notes ? String(row.notes) : undefined,
    paymentMethod:
      row.payment_method === 'bank-transfer' ? 'bank-transfer' : 'cod',
    items: itemsByOrder.get(String(row.id)) ?? [],
    subtotal: Number(row.subtotal_pkr) || 0,
    deliveryFee: Number(row.delivery_fee) || 0,
    total: Number(row.total_pkr) || 0,
    status: (row.status as OrderStatus) || 'pending',
    createdAt: String(row.created_at ?? new Date().toISOString()),
  }));
}

export async function updateOrderStatusInSupabase(
  id: string,
  status: OrderStatus
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteOrderInSupabase(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('orders').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadImageToSupabase(file: File): Promise<string | null> {
  if (!supabase) return null;
  const ext = (file.name.split('.').pop() || 'png')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const safeExt = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)
    ? ext
    : 'png';
  const fileName = `uploads/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${safeExt}`;

  const { error } = await supabase.storage
    .from('site-images')
    .upload(fileName, file, { upsert: false, contentType: file.type });

  if (error) return null;

  const { data } = supabase.storage.from('site-images').getPublicUrl(fileName);
  return data?.publicUrl || null;
}
