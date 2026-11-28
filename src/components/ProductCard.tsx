import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNGN, formatSilhouetteLabel, getDisplayPricingSummary } from '../data/products';
import { Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { openProduct, addToCart } = useStore();

  const genderLabel = product.gender === 'men' ? 'Men' : 'Women';
  const silhouetteLabel = formatSilhouetteLabel(product.silhouette);

  const priceSummary = getDisplayPricingSummary(product.pricing);

  const statusText = priceSummary.hasDiscount
    ? 'Special Offer'
    : product.isNewArrival
    ? 'New Arrival'
    : 'Bespoke Ready';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.availableSizes[Math.floor(product.availableSizes.length / 2)];
    addToCart({
      product,
      selectedSize: defaultSize,
      selectedLeather: product.leatherOptions[0],
      orderMode: 'ready-made',
    });
  };

  return (
    <article
      onClick={() => openProduct(product.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProduct(product.id);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Inspect ${product.name}`}
      className="group flex flex-col bg-white border border-slate-200/90 rounded-lg overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(16,46,112,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102E70] cursor-pointer"
    >
      {/* 4:5 Portrait Media Frame matching real footwear photos */}
      <div className="aspect-[4/5] w-full overflow-hidden border-b border-slate-100">
        <ProductVisual product={product} />
      </div>

      {/* Product Metadata & Dynamic Pricing */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs tracking-wide text-slate-500">
            <span className="uppercase">
              {genderLabel} <span aria-hidden="true">·</span> {silhouetteLabel}
            </span>
            <span
              className={`font-medium ${
                priceSummary.hasDiscount ? 'text-[#96721F]' : 'text-[#102E70]'
              }`}
            >
              {statusText}
            </span>
          </div>

          <h3 className="mt-2 font-sans text-base font-semibold text-[#0B1733] leading-snug group-hover:text-[#102E70] transition-colors">
            {product.name}
          </h3>

          <p className="mt-1 text-[13px] text-slate-500 line-clamp-1">
            {product.leatherFinish}
          </p>

          {product.categoryNeedsReview && (
            <p className="mt-1 text-[11px] text-[#96721F]">
              Unisex design · Category reviewable in Admin Portal
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
            {priceSummary.activePrice !== null ? (
              <>
                <span className="text-[15px] font-semibold text-[#0B1733]">
                  {formatNGN(priceSummary.activePrice)}
                </span>
                {priceSummary.hasDiscount && priceSummary.regularPrice !== null && (
                  <span className="text-xs text-slate-400 line-through">
                    {formatNGN(priceSummary.regularPrice)}
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs font-medium text-slate-600">
                Price on inquiry
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="px-3 py-1.5 min-h-[36px] rounded text-xs font-medium text-[#102E70] bg-[#F5F7FC] hover:bg-[#102E70] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add to Bag
            </button>
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center h-8 w-8 rounded text-slate-400 group-hover:text-[#96721F] transition-colors"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
