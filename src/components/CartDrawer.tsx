import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD,
  formatPkr,
  useCart,
} from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';

type DrawerStep = 'cart' | 'checkout' | 'receipt';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    deliveryFee,
    total,
    isOpen,
    lastOrder,
    closeCart,
    clearLastOrder,
    updateQty,
    removeItem,
    placeOrder,
  } = useCart();
  const { content } = useSiteContent();
  const brand = content.brand;

  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Faisalabad');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank-transfer'>(
    'cod'
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (lastOrder) {
      setStep('receipt');
    } else {
      setStep((prev) => (prev === 'receipt' ? 'cart' : prev));
    }
  }, [isOpen, lastOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  const receiptWhatsAppUrl = useMemo(() => {
    if (!lastOrder) return brand.whatsappHref;
    const lines = [
      `Assalam-o-Alaikum ${brand.name}, I just placed an order on your website:`,
      `Order ID: ${lastOrder.id}`,
      `Name: ${lastOrder.customerName}`,
      `Phone: ${lastOrder.phone}`,
      `Address: ${lastOrder.address}, ${lastOrder.city}`,
      `Payment: ${
        lastOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'
      }`,
      '',
      'Items:',
      ...lastOrder.items.map(
        (i) =>
          `- ${i.title}${i.variant ? ` (${i.variant})` : ''} × ${i.quantity} = ${formatPkr(
            i.price * i.quantity
          )}`
      ),
      '',
      `Total: ${formatPkr(lastOrder.total)}`,
    ];
    if (lastOrder.notes) lines.push(`Notes: ${lastOrder.notes}`);
    const base = brand.whatsappHref.replace(/\?.*$/, '');
    return `${base}?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [lastOrder, brand.name, brand.whatsappHref]);

  if (!isOpen) return null;

  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - subtotal
  );

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (address.trim().length < 6) {
      setError('Please enter your full delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      await placeOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: city.trim() || 'Faisalabad',
        address: address.trim(),
        notes: notes.trim(),
        paymentMethod,
      });
      setStep('receipt');
      setNotes('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not place your order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (step === 'receipt') {
      clearLastOrder();
      setStep('cart');
    }
    closeCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="p-1.5 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Back to cart"
              >
                <ArrowLeft className="w-4.5 h-4.5" />
              </button>
            )}
            <h2 className="font-display font-bold text-[19px] text-[#0a2351] truncate">
              {step === 'cart'
                ? `Your Order (${itemCount})`
                : step === 'checkout'
                ? 'Checkout'
                : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0a2351] cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-14 h-14 rounded-full bg-[#eef5ff] flex items-center justify-center text-[#0e5bd8]">
                    <ShoppingBag className="w-6.5 h-6.5" />
                  </div>
                  <h3 className="mt-4 font-display font-bold text-[18px] text-[#0a2351]">
                    Your cart is empty
                  </h3>
                  <p className="mt-1.5 text-[14px] text-slate-600 max-w-xs">
                    Add printing products from our catalog to place your order
                    online.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14px] px-6 py-2.5 rounded-full cursor-pointer transition-colors"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {remainingForFreeDelivery > 0 ? (
                    <p className="text-[12.5px] text-slate-600 pb-3 border-b border-slate-100 tabular-nums">
                      Add{' '}
                      <strong className="text-[#0a2351]">
                        {formatPkr(remainingForFreeDelivery)}
                      </strong>{' '}
                      more for free delivery across Faisalabad &amp; Pakistan.
                    </p>
                  ) : (
                    <p className="text-[12.5px] font-medium text-emerald-700 pb-3 border-b border-slate-100">
                      Free delivery unlocked on this order.
                    </p>
                  )}

                  <ul className="divide-y divide-slate-100">
                    {items.map((item) => (
                      <li key={item.key} className="py-3.5 flex gap-3.5">
                        <div className="w-18 h-18 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display font-bold text-[14.5px] text-[#0a2351] leading-snug">
                              {item.title}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.title}`}
                              className="p-1 text-slate-400 hover:text-red-600 rounded-md cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          {item.variant && (
                            <p className="text-[12px] text-slate-500 mt-0.5">
                              {item.variant}
                            </p>
                          )}
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQty(item.key, item.quantity - 1)
                                }
                                aria-label="Decrease quantity"
                                className="w-7.5 h-7.5 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-[13px] font-semibold text-[#0a2351] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQty(item.key, item.quantity + 1)
                                }
                                aria-label="Increase quantity"
                                className="w-7.5 h-7.5 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="text-[14px] font-bold text-[#0a2351] tabular-nums">
                              {formatPkr(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form
              id="cart-checkout-form"
              onSubmit={handleCheckoutSubmit}
              className="space-y-4"
            >
              {error && (
                <p className="text-[13px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2">
                  {error}
                </p>
              )}

              <div>
                <label
                  htmlFor="co-name"
                  className="block text-[13px] font-semibold text-[#0a2351] mb-1"
                >
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Muhammad Ali"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="co-phone"
                    className="block text-[13px] font-semibold text-[#0a2351] mb-1"
                  >
                    Phone / WhatsApp
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX XXXXXXX"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] tabular-nums focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="co-city"
                    className="block text-[13px] font-semibold text-[#0a2351] mb-1"
                  >
                    City
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Faisalabad"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="block text-[13px] font-semibold text-[#0a2351] mb-1"
                >
                  Delivery Address
                </label>
                <textarea
                  id="co-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Shop #, Street, Area..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20 resize-none"
                />
              </div>

              <div>
                <span className="block text-[13px] font-semibold text-[#0a2351] mb-1.5">
                  Payment Method
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`py-2.5 px-3 rounded-lg border text-[13px] font-semibold cursor-pointer transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#0e5bd8] bg-[#eef5ff] text-[#0e5bd8]'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank-transfer')}
                    className={`py-2.5 px-3 rounded-lg border text-[13px] font-semibold cursor-pointer transition-colors ${
                      paymentMethod === 'bank-transfer'
                        ? 'border-[#0e5bd8] bg-[#eef5ff] text-[#0e5bd8]'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    Bank Transfer
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="co-notes"
                  className="block text-[13px] font-semibold text-[#0a2351] mb-1"
                >
                  Logo / Design Notes (Optional)
                </label>
                <textarea
                  id="co-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Colors, custom text, or preferred delivery day..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20 resize-none"
                />
              </div>

              {/* Compact Order Summary */}
              <div className="pt-3 border-t border-slate-200 space-y-1.5 text-[13.5px]">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-2 text-slate-600"
                  >
                    <span className="truncate">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {formatPkr(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </form>
          )}

          {step === 'receipt' && lastOrder && (
            <div className="py-4 space-y-5">
              <div className="text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="mt-3 font-display font-bold text-[22px] text-[#0a2351]">
                  Order Received!
                </h3>
                <p className="mt-1 text-[13.5px] text-slate-600">
                  Order{' '}
                  <strong className="text-[#0a2351] tabular-nums">
                    {lastOrder.id}
                  </strong>{' '}
                  confirmed — our team will call you shortly on{' '}
                  <strong className="text-[#0a2351] tabular-nums">
                    {lastOrder.phone}
                  </strong>
                  .
                </p>
              </div>

              <div className="border-t border-b border-slate-200 py-4 space-y-2.5 text-[13.5px]">
                {lastOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0a2351]">
                        {item.title}
                      </p>
                      <p className="text-[12px] text-slate-500">
                        {item.variant ? `${item.variant} · ` : ''}Qty{' '}
                        {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-[#0a2351] tabular-nums shrink-0">
                      {formatPkr(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <dl className="space-y-1.5 text-[13.5px]">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Deliver To</dt>
                  <dd className="text-right font-medium text-[#0a2351] max-w-[230px]">
                    {lastOrder.address}, {lastOrder.city}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Payment</dt>
                  <dd className="font-medium text-[#0a2351]">
                    {lastOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery'
                      : 'Bank Transfer'}
                  </dd>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-100 text-[15px]">
                  <dt className="font-bold text-[#0a2351]">Total</dt>
                  <dd className="font-bold text-[#0e5bd8] tabular-nums">
                    {formatPkr(lastOrder.total)}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2.5 pt-2">
                <a
                  href={receiptWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold text-[14px] px-5 py-3 rounded-full transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Receipt on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold text-[14px] px-5 py-2.5 rounded-full cursor-pointer transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {step !== 'receipt' && items.length > 0 && (
          <div className="px-5 py-4 border-t border-slate-200 bg-slate-50/70 space-y-3 shrink-0">
            <div className="space-y-1 text-[13.5px]">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">
                  {formatPkr(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="tabular-nums font-medium">
                  {deliveryFee === 0 ? 'Free' : formatPkr(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-[16px] font-bold text-[#0a2351]">
                <span>Total</span>
                <span className="tabular-nums">{formatPkr(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14.5px] py-3 rounded-full cursor-pointer transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="cart-checkout-form"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0e5bd8] hover:bg-[#0a4ab3] disabled:opacity-65 text-white font-semibold text-[14.5px] py-3 rounded-full cursor-pointer transition-colors"
              >
                {submitting
                  ? 'Placing Order...'
                  : `Place Order — ${formatPkr(total)}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
