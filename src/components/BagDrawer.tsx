import { ArrowLeft, CheckCircle2, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_CONTACT, formatNGN, resolveModePricing } from '../data/products';
import { ProductVisual } from './ProductVisual';

export function BagDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    hasUnpricedCartItems,
    isBagOpen,
    lastOrderReceipt,
    setIsBagOpen,
    updateQuantity,
    removeFromCart,
    submitOrder,
    clearReceipt,
    buildWhatsAppUrl,
    navigateTo,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [locationNote, setLocationNote] = useState('');
  const [address, setAddress] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isBagOpen) return null;

  const handleClose = () => {
    setIsBagOpen(false);
    setStep('bag');
    setFormError(null);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !locationNote.trim() || !address.trim()) {
      setFormError('Please enter your full name, phone number, city/state, and delivery address.');
      return;
    }
    setFormError(null);
    setSubmittingOrder(true);
    try {
      await submitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        locationNote: locationNote.trim(),
        address: address.trim(),
      });
      setCustomerName('');
      setPhone('');
      setEmail('');
      setLocationNote('');
      setAddress('');
      setStep('bag');
    } catch (error) {
      const rawMessage = error instanceof Error ? error.message : '';
      const friendlyMessage =
        rawMessage && !rawMessage.startsWith('{')
          ? rawMessage
          : 'Unable to record your order right now. Please tap "Order Directly via WhatsApp" or try again.';
      setFormError(friendlyMessage);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const confirmedWhatsAppUrl = lastOrderReceipt
    ? buildWhatsAppUrl(
        [
          `Hello ${BRAND_CONTACT.handlerName} (${BRAND_CONTACT.whatsappProfileName}), I just submitted Order ${lastOrderReceipt.orderReference}:`,
          `Name: ${lastOrderReceipt.customerName}`,
          `Phone: ${lastOrderReceipt.phone}`,
          ...(lastOrderReceipt.email ? [`Email: ${lastOrderReceipt.email}`] : []),
          `Location: ${lastOrderReceipt.locationNote}`,
          `Address: ${lastOrderReceipt.address}`,
          '',
          ...lastOrderReceipt.items.map((i, idx) => {
            const p = resolveModePricing(i.product.pricing, i.orderMode);
            const priceText =
              p.activePrice !== null
                ? formatNGN(p.activePrice * i.quantity)
                : 'Price on inquiry';
            const modeText =
              i.orderMode === 'bespoke'
                ? `Bespoke${
                    i.bespokeSpec?.instepWidth ? ` (${i.bespokeSpec.instepWidth} instep` : ' ('
                  }${i.bespokeSpec?.footLengthCm ? `, ${i.bespokeSpec.footLengthCm} cm` : ''}${
                    i.bespokeSpec?.customNotes ? `, Note: ${i.bespokeSpec.customNotes}` : ''
                  })`
                : 'Ready-Made';
            return `${idx + 1}. ${i.product.name} — EU ${i.selectedSize} | ${i.selectedLeather} | ${modeText} | Qty ${i.quantity} — ${priceText}`;
          }),
          ...(lastOrderReceipt.subtotalNGN !== null
            ? [`Subtotal: ${formatNGN(lastOrderReceipt.subtotalNGN)}`]
            : []),
        ].join('\n')
      )
    : BRAND_CONTACT.whatsappBaseUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#07132E]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="absolute inset-0" onClick={handleClose} aria-hidden="true" />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && !lastOrderReceipt && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Return to bag items"
                className="p-1.5 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#0B1733]">
              {lastOrderReceipt
                ? 'Order Recorded'
                : step === 'checkout'
                ? 'Delivery Details'
                : `Shopping Bag (${cartCount})`}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="h-9 w-9 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-[#0B1733] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lastOrderReceipt ? (
            <div className="space-y-5">
              <div className="p-5 rounded-lg bg-[#F5F7FC] border border-[#102E70]/20">
                <div className="flex items-center gap-2 text-[#102E70]">
                  <CheckCircle2 className="h-5 w-5 text-[#96721F]" aria-hidden="true" />
                  <span className="text-sm font-semibold">
                    Order {lastOrderReceipt.orderReference} Saved for Bella
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Thank you, {lastOrderReceipt.customerName}. Your order has been recorded in
                  BELLA FOOTWEARS&apos; order inbox. Handler {BRAND_CONTACT.handlerName} will reach
                  out to <span className="font-medium text-[#0B1733]">{lastOrderReceipt.phone}</span>{' '}
                  regarding delivery to{' '}
                  <span className="font-medium text-[#0B1733]">{lastOrderReceipt.locationNote}</span>.
                  For instant chat confirmation, tap below to send this receipt on WhatsApp.
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                {lastOrderReceipt.items.map((item) => {
                  const p = resolveModePricing(item.product.pricing, item.orderMode);
                  return (
                    <div key={item.cartItemId} className="p-3.5 flex justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium text-[#0B1733]">{item.product.name}</p>
                        <p className="text-xs text-slate-500">
                          EU {item.selectedSize} ·{' '}
                          {item.orderMode === 'bespoke' ? 'Bespoke' : 'Ready-Made'} · Qty{' '}
                          {item.quantity}
                        </p>
                      </div>
                      <span className="font-medium text-[#0B1733] tabular-nums">
                        {p.activePrice !== null
                          ? formatNGN(p.activePrice * item.quantity)
                          : 'On inquiry'}
                      </span>
                    </div>
                  );
                })}
                {lastOrderReceipt.subtotalNGN !== null && (
                  <div className="p-3.5 flex justify-between text-sm font-semibold bg-slate-50">
                    <span>Subtotal</span>
                    <span className="text-[#102E70] tabular-nums">
                      {formatNGN(lastOrderReceipt.subtotalNGN)}
                    </span>
                  </div>
                )}
              </div>

              <a
                href={confirmedWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                <span>Send Order on WhatsApp to Bella</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  clearReceipt();
                  handleClose();
                }}
                className="w-full py-2.5 text-xs font-medium text-slate-600 hover:text-[#102E70] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-display text-2xl font-semibold text-[#0B1733]">
                Your Bag Is Empty
              </p>
              <p className="mt-2 text-sm text-slate-500 max-w-xs">
                Discover our handcrafted men&apos;s and women&apos;s palm slippers, slides, and
                sandals.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigateTo({ view: 'collection', filter: 'men' });
                  }}
                  className="px-4 py-2.5 rounded-md bg-[#102E70] text-white text-xs font-medium cursor-pointer"
                >
                  Shop Men
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigateTo({ view: 'collection', filter: 'women' });
                  }}
                  className="px-4 py-2.5 rounded-md border border-[#102E70] text-[#102E70] text-xs font-medium cursor-pointer"
                >
                  Shop Women
                </button>
              </div>
            </div>
          ) : step === 'bag' ? (
            <div className="divide-y divide-slate-200">
              {cart.map((item) => {
                const itemPricing = resolveModePricing(item.product.pricing, item.orderMode);
                return (
                  <div key={item.cartItemId} className="py-4 first:pt-0 flex gap-4">
                    <div className="w-20 h-24 rounded-md overflow-hidden border border-slate-200 shrink-0 bg-[#F7F9FC]">
                      <ProductVisual product={item.product} interactiveHover={false} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sans text-sm font-semibold text-[#0B1733] leading-snug">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Remove ${item.product.name}`}
                          className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        EU {item.selectedSize} · {item.selectedLeather}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#96721F]">
                        {item.orderMode === 'bespoke'
                          ? `Bespoke (${item.bespokeSpec?.instepWidth ?? 'Standard'}${
                              item.bespokeSpec?.footLengthCm
                                ? `, ${item.bespokeSpec.footLengthCm} cm`
                                : ''
                            })`
                          : 'Ready-Made'}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-slate-200 rounded-md">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, -1)}
                            aria-label="Decrease quantity"
                            className="h-8 w-8 inline-flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, 1)}
                            aria-label="Increase quantity"
                            className="h-8 w-8 inline-flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#0B1733] tabular-nums">
                          {itemPricing.activePrice !== null
                            ? formatNGN(itemPricing.activePrice * item.quantity)
                            : 'Price on inquiry'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <form id="checkout-order-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Complete your contact details below. Handler {BRAND_CONTACT.handlerName} (
                {BRAND_CONTACT.location}) will confirm pricing and delivery options with you directly.
              </p>

              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#102E70]"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-phone"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-email"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Email Address (Optional)
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#102E70]"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-location"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  City &amp; State *
                </label>
                <input
                  id="chk-location"
                  type="text"
                  required
                  value={locationNote}
                  onChange={(e) => setLocationNote(e.target.value)}
                  placeholder="Enter your city and state"
                  className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#102E70]"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-address"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Delivery Street &amp; Landmark *
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address, area, and nearest landmark"
                  className="w-full p-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#102E70]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {formError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Footer Actions */}
        {cart.length > 0 && !lastOrderReceipt && (
          <div className="p-6 border-t border-slate-200 bg-[#F7F9FC] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">
                {hasUnpricedCartItems && cartSubtotal !== null
                  ? 'Priced Items Subtotal'
                  : 'Item Subtotal'}
              </span>
              <span className="text-lg font-semibold text-[#0B1733] tabular-nums">
                {cartSubtotal !== null ? formatNGN(cartSubtotal) : 'Price on inquiry'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {hasUnpricedCartItems
                ? 'Items marked "Price on inquiry" will be confirmed via WhatsApp.'
                : 'Delivery arrangements are confirmed directly upon order review.'}
            </p>

            {step === 'bag' ? (
              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3 px-4 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Proceed to Order Summary
                </button>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[44px] rounded-md border border-[#102E70] text-[#102E70] hover:bg-white text-sm font-medium transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#96721F]" aria-hidden="true" />
                  <span>Order Directly via WhatsApp</span>
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="submit"
                  form="checkout-order-form"
                  disabled={submittingOrder}
                  className="w-full py-3 px-4 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submittingOrder ? 'Saving Order...' : 'Confirm Order Request'}
                </button>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[42px] rounded-md border border-[#102E70] text-[#102E70] hover:bg-white text-xs font-medium transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#96721F]" aria-hidden="true" />
                  <span>Or Send Directly via WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
