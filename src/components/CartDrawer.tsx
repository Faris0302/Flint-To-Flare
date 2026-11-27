import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { CheckoutFormState } from '../types/store';
import {
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  validateCheckoutForm,
  type CheckoutFieldErrors,
} from '../utils/catalog';
import { ResilientImage } from './ResilientImage';

const INITIAL_FORM: CheckoutFormState = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  paymentMethod: 'card',
};

export function CartDrawer() {
  const {
    items,
    summary,
    isDrawerOpen,
    lastOrder,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
    setOrderConfirmation,
  } = useCart();

  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [form, setForm] = useState<CheckoutFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutFieldErrors>({});

  if (!isDrawerOpen) return null;

  const handleClose = () => {
    setStep('bag');
    setErrors({});
    closeDrawer();
  };

  const handleCheckoutSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateCheckoutForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const orderNum = `FTF-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderConfirmation({
      orderNumber: orderNum,
      customerName: form.fullName.trim(),
      total: summary.total,
      itemCount: summary.itemCount,
      paymentMethod: form.paymentMethod,
      estimatedDispatch: 'Ships within 24 hours',
    });
    clearCart();
    setForm(INITIAL_FORM);
    setErrors({});
    setStep('bag');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
    >
      <div
        className="flex-1"
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside className="w-full max-w-[440px] h-full bg-[#F8F7F4] border-l border-black/10 flex flex-col justify-between overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-black/[0.08] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#B85D19]" strokeWidth={1.75} />
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              {lastOrder
                ? 'Order Confirmed'
                : step === 'checkout'
                  ? 'Delivery Details'
                  : `Your Bag (${summary.itemCount})`}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 inline-flex items-center justify-center text-[#4C4943] hover:text-[#141413] border border-black/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lastOrder ? (
            <div className="bg-white border border-black/[0.08] p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#1F5E3B]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="text-sm font-semibold">
                  Order #{lastOrder.orderNumber} Confirmed — Preparing Shipment
                </span>
              </div>
              <p className="text-sm text-[#4C4943] leading-relaxed">
                Thank you, {lastOrder.customerName}. Your {lastOrder.itemCount}{' '}
                {lastOrder.itemCount === 1 ? 'piece is' : 'pieces are'} queued at
                our studio ({lastOrder.estimatedDispatch}).
              </p>
              <dl className="pt-3 border-t border-black/[0.06] space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#6B6760]">Payment Method</dt>
                  <dd className="font-medium text-[#141413]">
                    {lastOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6B6760]">Total</dt>
                  <dd className="font-mono font-semibold text-[#141413] tabular-nums">
                    {formatCurrency(lastOrder.total)}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl text-[#141413]">
                Your bag is currently empty
              </p>
              <p className="text-sm text-[#6B6760] max-w-xs mx-auto">
                Add fine jewellery, home objects, or pickleball equipment to
                prepare your dispatch.
              </p>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-4">
              {/* Free shipping note */}
              <div className="bg-white border border-black/[0.08] px-4 py-3 text-xs text-[#4C4943]">
                {summary.qualifiesForFreeShipping ? (
                  <span>
                    Complimentary express shipping unlocked (orders over{' '}
                    <span className="font-mono tabular-nums">
                      {formatCurrency(FREE_SHIPPING_THRESHOLD)}
                    </span>
                    ).
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <span className="font-mono font-semibold text-[#141413] tabular-nums">
                      {formatCurrency(summary.remainingForFreeShipping)}
                    </span>{' '}
                    more for complimentary express shipping.
                  </span>
                )}
              </div>

              <ul className="divide-y divide-black/[0.07] bg-white border border-black/[0.08]">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="p-4 flex gap-4"
                  >
                    <div className="w-20 h-16 bg-[#EFECE6] shrink-0 overflow-hidden">
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-cover ${item.imagePosition ?? 'object-center'}`}
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#141413] truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variantId)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#78746C] hover:text-[#B85D19] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs text-[#6B6760]">{item.variantLabel}</p>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center border border-black/15 bg-[#F8F7F4]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity - 1,
                              )
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-7 h-7 inline-flex items-center justify-center text-[#141413] hover:bg-black/5 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity + 1,
                              )
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-7 h-7 inline-flex items-center justify-center text-[#141413] hover:bg-black/5 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-medium text-[#141413] tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              noValidate
              className="space-y-4 bg-white border border-black/[0.08] p-5"
            >
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#141413] mb-1"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Elena Vance"
                  className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                />
                {errors.fullName ? (
                  <p className="mt-1 text-xs text-[#9E2A1B]">{errors.fullName}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold text-[#141413] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="elena@studio.com"
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                  />
                  {errors.email ? (
                    <p className="mt-1 text-xs text-[#9E2A1B]">{errors.email}</p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#141413] mb-1"
                  >
                    Phone
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 415 555 0192"
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                  />
                  {errors.phone ? (
                    <p className="mt-1 text-xs text-[#9E2A1B]">{errors.phone}</p>
                  ) : null}
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#141413] mb-1"
                >
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="742 Valencia Street"
                  className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                />
                {errors.address ? (
                  <p className="mt-1 text-xs text-[#9E2A1B]">{errors.address}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-semibold text-[#141413] mb-1"
                  >
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="San Francisco"
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                  />
                  {errors.city ? (
                    <p className="mt-1 text-xs text-[#9E2A1B]">{errors.city}</p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-postal"
                    className="block text-xs font-semibold text-[#141413] mb-1"
                  >
                    Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    required
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm({ ...form, postalCode: e.target.value })
                    }
                    placeholder="94110"
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                  />
                  {errors.postalCode ? (
                    <p className="mt-1 text-xs text-[#9E2A1B]">
                      {errors.postalCode}
                    </p>
                  ) : null}
                </div>
              </div>

              <fieldset className="pt-2">
                <legend className="text-xs font-semibold text-[#141413] mb-2">
                  Payment Method
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'card' })}
                    className={`py-2 px-3 text-xs font-medium border cursor-pointer ${
                      form.paymentMethod === 'card'
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-[#F8F7F4] text-[#4C4943] border-black/15'
                    }`}
                  >
                    Card Checkout
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'cod' })}
                    className={`py-2 px-3 text-xs font-medium border cursor-pointer ${
                      form.paymentMethod === 'cod'
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-[#F8F7F4] text-[#4C4943] border-black/15'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </fieldset>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {!lastOrder && items.length > 0 ? (
          <div className="px-6 py-5 bg-white border-t border-black/[0.08] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5E5A53]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(summary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#5E5A53]">
                <span>Shipping</span>
                <span className="font-mono tabular-nums">
                  {summary.shippingFee === 0
                    ? 'Complimentary'
                    : formatCurrency(summary.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#141413] pt-1.5 border-t border-black/[0.06]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(summary.total)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 text-xs font-semibold text-[#141413] border border-black/15 hover:bg-black/5 transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3 px-4 text-xs font-semibold text-white bg-[#B85D19] hover:bg-[#9D4D12] transition-colors cursor-pointer"
                >
                  Place Order ({formatCurrency(summary.total)})
                </button>
              </div>
            )}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
