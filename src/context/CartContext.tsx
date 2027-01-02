import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { placeOrderToSupabase } from '../lib/supabaseStore';
import { OrderRecord, ProductItem } from '../types';

export interface CartItem {
  key: string;
  productId: string;
  title: string;
  variant?: string;
  price: number;
  unitLabel?: string;
  image: string;
  quantity: number;
}

export interface PlaceOrderInput {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  paymentMethod: 'cod' | 'bank-transfer';
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  isOpen: boolean;
  lastOrder: OrderRecord | null;
  openCart: () => void;
  closeCart: () => void;
  clearLastOrder: () => void;
  addItem: (
    product: ProductItem,
    variant?: string,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  updateQty: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => Promise<OrderRecord>;
}

const CART_STORAGE_KEY = 'alharm_cart_items';
export const LOCAL_ORDERS_KEY = 'alharm_local_orders';
export const FREE_DELIVERY_THRESHOLD = 5000;
export const STANDARD_DELIVERY_FEE = 250;

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is CartItem =>
        Boolean(
          i &&
            typeof i.key === 'string' &&
            typeof i.productId === 'string' &&
            typeof i.title === 'string' &&
            typeof i.price === 'number' &&
            typeof i.quantity === 'number' &&
            i.quantity > 0
        )
    );
  } catch {
    return [];
  }
}

export function readLocalOrders(): OrderRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalOrders(orders: OrderRecord[]): void {
  try {
    window.localStorage.setItem(
      LOCAL_ORDERS_KEY,
      JSON.stringify(orders.slice(0, 100))
    );
  } catch {
    // Ignore storage quota errors.
  }
}

export function formatPkr(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    typeof window === 'undefined' ? [] : readCart()
  );
  const [isOpen, setIsOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors.
    }
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const clearLastOrder = useCallback(() => setLastOrder(null), []);

  const addItem = useCallback(
    (
      product: ProductItem,
      variant?: string,
      quantity = 1,
      openDrawer = true
    ) => {
      const price =
        typeof product.price === 'number' && product.price > 0
          ? Math.round(product.price)
          : 0;
      if (price <= 0) return;

      const selectedVariant =
        variant ||
        (Array.isArray(product.variants) && product.variants.length > 0
          ? product.variants[0]
          : undefined);
      const key = `${product.id}::${selectedVariant || 'default'}`;
      const qtyToAdd = Math.max(1, Math.min(500, Math.round(quantity)));

      setLastOrder(null);
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(500, i.quantity + qtyToAdd) }
              : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            title: product.title,
            variant: selectedVariant,
            price,
            unitLabel: product.unitLabel,
            image: product.image,
            quantity: qtyToAdd,
          },
        ];
      });
      if (openDrawer) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    const clamped = Math.min(500, Math.round(quantity));
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: clamped } : i))
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items]
  );

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<OrderRecord> => {
      if (items.length === 0) {
        throw new Error('Your cart is empty.');
      }

      const orderItems = items.map((i) => ({
        productId: i.productId,
        title: i.title,
        variant: i.variant,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      }));

      if (isSupabaseConfigured && supabase) {
        try {
          const supaOrder = await placeOrderToSupabase({
            ...input,
            items: orderItems,
          });
          setLastOrder(supaOrder);
          setItems([]);
          return supaOrder;
        } catch {
          // Fall back to server API if Supabase tables aren't ready yet.
        }
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...input,
          items: orderItems,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? ((await res.json()) as {
            order?: OrderRecord;
            storage?: string;
            error?: string;
          })
        : null;

      if (!res.ok || !data?.order) {
        throw new Error(
          data?.error || 'Could not place your order. Please try again.'
        );
      }

      if (data.storage === 'ephemeral') {
        const existingLocal = readLocalOrders().filter(
          (o) => o.id !== data.order!.id
        );
        writeLocalOrders([data.order, ...existingLocal]);
      }

      setLastOrder(data.order);
      setItems([]);
      return data.order;
    },
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      subtotal,
      deliveryFee,
      total,
      isOpen,
      lastOrder,
      openCart,
      closeCart,
      clearLastOrder,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      placeOrder,
    }),
    [
      items,
      itemCount,
      subtotal,
      deliveryFee,
      total,
      isOpen,
      lastOrder,
      openCart,
      closeCart,
      clearLastOrder,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      placeOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
