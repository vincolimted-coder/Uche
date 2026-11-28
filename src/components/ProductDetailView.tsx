import { ArrowLeft, Check, MessageCircle, Ruler, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_CONTACT, formatNGN, formatSilhouetteLabel, resolveModePricing } from '../data/products';
import { InstepWidth, OrderMode, Product } from '../types/store';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { products, navigateTo, addToCart, buildWhatsAppUrl } = useStore();

  const [selectedSize, setSelectedSize] = useState<number>(
    product.availableSizes[Math.floor(product.availableSizes.length / 2)]
  );
  const [selectedLeather, setSelectedLeather] = useState<string>(product.leatherOptions[0]);
  const [orderMode, setOrderMode] = useState<OrderMode>('ready-made');
  const [footLengthCm, setFootLengthCm] = useState('');
  const [instepWidth, setInstepWidth] = useState<InstepWidth>('Standard');
  const [customNotes, setCustomNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const modePricing = resolveModePricing(product.pricing, orderMode);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.gender === product.gender)
    .slice(0, 3);

  const handleAddToBag = () => {
    if (orderMode === 'bespoke' && footLengthCm.trim()) {
      const numeric = Number(footLengthCm);
      if (Number.isNaN(numeric) || numeric < 20 || numeric > 35) {
        setValidationError('Please enter a valid foot length between 20 cm and 35 cm.');
        return;
      }
    }
    setValidationError(null);
    addToCart({
      product,
      selectedSize,
      selectedLeather,
      orderMode,
      bespokeSpec:
        orderMode === 'bespoke'
          ? {
              footLengthCm: footLengthCm.trim(),
              instepWidth,
              customNotes: customNotes.trim(),
            }
          : undefined,
    });
  };

  const priceLine =
    modePricing.activePrice !== null
      ? modePricing.hasDiscount && modePricing.regularPrice !== null
        ? `${formatNGN(modePricing.activePrice)} (Special Offer — Regular ${formatNGN(
            modePricing.regularPrice
          )})`
        : formatNGN(modePricing.activePrice)
      : 'Please confirm price';

  const whatsAppMessageTemplate =
    orderMode === 'bespoke'
      ? [
          `Hello ${BRAND_CONTACT.handlerName} (${BRAND_CONTACT.whatsappProfileName} / ${BRAND_CONTACT.brandName}), I would like to make a BESPOKE footwear inquiry:`,
          `• Product: ${product.name}`,
          `• Category: ${product.gender === 'men' ? "Men's" : "Women's"}`,
          `• Finish: ${selectedLeather}`,
          `• Base EU Size: EU ${selectedSize}`,
          `• Instep / Width: ${instepWidth}`,
          ...(footLengthCm.trim() ? [`• Foot Length: ${footLengthCm.trim()} cm`] : []),
          ...(customNotes.trim() ? [`• Bespoke Notes: ${customNotes.trim()}`] : []),
          `• Listed Price: ${priceLine}`,
          '',
          'Please confirm bespoke production details and delivery arrangements.',
        ].join('\n')
      : [
          `Hello ${BRAND_CONTACT.handlerName} (${BRAND_CONTACT.whatsappProfileName} / ${BRAND_CONTACT.brandName}), I would like to purchase a READY-MADE pair:`,
          `• Product: ${product.name}`,
          `• Category: ${product.gender === 'men' ? "Men's" : "Women's"}`,
          `• Finish: ${selectedLeather}`,
          `• EU Size: EU ${selectedSize}`,
          `• Listed Price: ${priceLine}`,
          '',
          'Please confirm availability and delivery arrangements.',
        ].join('\n');

  const whatsAppOrderUrl = buildWhatsAppUrl(whatsAppMessageTemplate);

  const silhouetteLabel = formatSilhouetteLabel(product.silhouette);

  return (
    <section className="py-10 sm:py-14 pb-28 sm:pb-24 bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={() => navigateTo({ view: 'collection', filter: product.gender })}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#102E70] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to {product.gender === 'men' ? "Men's" : "Women's"} Collection</span>
        </button>

        {/* Contiguous PDP Layout */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Gallery & Craft Specs */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
            <div className="aspect-[4/5] w-full rounded-lg overflow-hidden border border-slate-200 bg-[#F7F9FC]">
              <ProductVisual product={product} interactiveHover={false} />
            </div>

            <div className="p-6 rounded-lg bg-[#F7F9FC] border border-slate-200 space-y-3">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#96721F]">
                Materials &amp; Details
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-1">
                <div>
                  <dt className="text-xs text-slate-500">Finish</dt>
                  <dd className="mt-0.5 font-medium text-[#0B1733]">{selectedLeather}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Footbed</dt>
                  <dd className="mt-0.5 font-medium text-[#0B1733]">{product.liningDetail}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500">Sole</dt>
                  <dd className="mt-0.5 font-medium text-[#0B1733]">{product.soleConstruction}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: Contiguous Purchase & Bespoke Sizing Module */}
          <div className="lg:col-span-6 space-y-6">
            <div className="pb-6 border-b border-slate-200">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-slate-500">
                {product.gender === 'men' ? 'Men' : 'Women'} <span aria-hidden="true">·</span>{' '}
                {silhouetteLabel}
                {product.isNewArrival && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#102E70]">New Arrival</span>
                  </>
                )}
              </p>

              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733] text-balance">
                {product.name}
              </h1>

              {/* Dynamic Mode-Aware Pricing */}
              <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
                {modePricing.activePrice !== null ? (
                  <>
                    <span className="text-2xl font-semibold text-[#102E70]">
                      {formatNGN(modePricing.activePrice)}
                    </span>
                    {modePricing.hasDiscount && modePricing.regularPrice !== null && (
                      <>
                        <span className="text-base text-slate-400 line-through">
                          {formatNGN(modePricing.regularPrice)}
                        </span>
                        <span className="text-xs font-semibold text-[#96721F]">
                          Save {formatNGN(modePricing.savingsAmount)}
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <span className="text-base font-medium text-slate-600">
                    Price on inquiry ({orderMode === 'bespoke' ? 'Bespoke' : 'Ready-Made'})
                  </span>
                )}
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
                {product.description}
              </p>
            </div>

            {/* Finish Selector */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2.5">
                Finish: <span className="text-[#102E70]">{selectedLeather}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.leatherOptions.map((option) => {
                  const active = selectedLeather === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelectedLeather(option)}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#102E70] border-[#102E70] text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#102E70]'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Order Type Toggle: Ready-Made vs Bespoke */}
            {product.supportsBespoke && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2.5">
                  Fit &amp; Crafting Option
                </p>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#F5F7FC] border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('ready-made');
                      setValidationError(null);
                    }}
                    className={`py-2.5 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      orderMode === 'ready-made'
                        ? 'bg-white text-[#102E70] shadow-sm border border-slate-200'
                        : 'text-slate-600 hover:text-[#0B1733]'
                    }`}
                  >
                    Ready-Made (Standard EU)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('bespoke');
                      setValidationError(null);
                    }}
                    className={`py-2.5 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      orderMode === 'bespoke'
                        ? 'bg-[#102E70] text-white shadow-sm'
                        : 'text-slate-600 hover:text-[#0B1733]'
                    }`}
                  >
                    Bespoke Custom Fit
                  </button>
                </div>
              </div>
            )}

            {/* EU Size Grid */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  {orderMode === 'bespoke' ? 'Base EU Size Reference' : 'Select EU Size'}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">Selected: EU {selectedSize}</span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {product.availableSizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`h-11 rounded-md text-sm font-medium tabular-nums border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#102E70] border-[#102E70] text-white'
                          : 'bg-white border-slate-200 text-[#0B1733] hover:border-[#102E70]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bespoke Measurement Panel */}
            {orderMode === 'bespoke' && (
              <div className="p-5 rounded-lg bg-[#F7F9FC] border border-[#C59B38]/50 space-y-4">
                <div className="flex items-center gap-2 text-[#102E70]">
                  <Ruler className="h-4 w-4 text-[#96721F]" aria-hidden="true" />
                  <h3 className="font-sans text-sm font-semibold">
                    Bespoke Fit Specifications
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bespoke-foot-length"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Foot Length in cm (Optional)
                    </label>
                    <input
                      id="bespoke-foot-length"
                      type="number"
                      step="0.1"
                      min="20"
                      max="35"
                      value={footLengthCm}
                      onChange={(e) => setFootLengthCm(e.target.value)}
                      placeholder="e.g. 27.5"
                      className="w-full h-10 px-3 rounded-md bg-white border border-slate-300 text-sm text-[#0B1733] tabular-nums focus:outline-none focus:border-[#102E70]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bespoke-instep"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Instep &amp; Width Profile
                    </label>
                    <select
                      id="bespoke-instep"
                      value={instepWidth}
                      onChange={(e) => setInstepWidth(e.target.value as InstepWidth)}
                      className="w-full h-10 px-3 rounded-md bg-white border border-slate-300 text-sm text-[#0B1733] focus:outline-none focus:border-[#102E70]"
                    >
                      <option value="Narrow">Narrow Fit</option>
                      <option value="Standard">Standard Fit</option>
                      <option value="Wide">Wide / High Instep</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bespoke-notes"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Custom Notes (Arch, strap tension, or colour request)
                  </label>
                  <input
                    id="bespoke-notes"
                    type="text"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="e.g. Slightly wider strap fit"
                    className="w-full h-10 px-3 rounded-md bg-white border border-slate-300 text-sm text-[#0B1733] focus:outline-none focus:border-[#102E70]"
                  />
                </div>

                {validationError && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {validationError}
                  </p>
                )}
              </div>
            )}

            {/* Primary Purchase Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                <span>
                  {modePricing.activePrice !== null
                    ? `Add to Bag — ${formatNGN(modePricing.activePrice)}`
                    : 'Add to Bag'}
                </span>
              </button>

              <a
                href={whatsAppOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-md border border-[#102E70] text-[#102E70] hover:bg-[#F5F7FC] text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#96721F]" aria-hidden="true" />
                <span>Order via WhatsApp</span>
              </a>
            </div>

            {/* Craft Highlights */}
            <div className="pt-6 border-t border-slate-200 space-y-3">
              <ul className="space-y-2">
                {product.craftNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <Check className="h-4 w-4 text-[#96721F] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
              <p className="pt-2 text-xs text-slate-500">
                Location: {BRAND_CONTACT.location}. Delivery arrangements are confirmed directly
                with Handler {BRAND_CONTACT.handlerName} on WhatsApp.
              </p>
            </div>
          </div>
        </div>

        {/* Related Styles */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-slate-200">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1733]">
              More from {product.gender === 'men' ? "Men's" : "Women's"} Footwear
            </h2>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating 'Order via WhatsApp' Button on Product Detail Pages */}
      <a
        href={whatsAppOrderUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Order ${product.name} (${orderMode === 'bespoke' ? 'Bespoke Inquiry' : 'Ready-Made Purchase'}) via WhatsApp`}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 px-5 py-3 min-h-[46px] rounded-full bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold shadow-[0_12px_28px_rgba(7,19,46,0.28)] border border-[#C59B38]/80 transition-transform duration-150 hover:-translate-y-0.5"
      >
        <MessageCircle className="h-4 w-4 text-[#D8B458] shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">
          Order via WhatsApp
        </span>
      </a>
    </section>
  );
}
