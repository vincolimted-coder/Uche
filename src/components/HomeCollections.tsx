import { ArrowRight, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BRAND_CONTACT,
  formatNGN,
  formatSilhouetteLabel,
  getDisplayPricingSummary,
  hasAnyDiscount,
} from '../data/products';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

export function HomeCollections() {
  const { products, navigateTo, openProduct, addToCart, buildWhatsAppUrl } = useStore();

  const menFeatured = products.filter((p) => p.gender === 'men').slice(0, 3);
  const womenFeatured = products.filter((p) => p.gender === 'women').slice(0, 3);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 3);
  const specialOffers = products.filter((p) => hasAnyDiscount(p.pricing)).slice(0, 3);

  return (
    <>
      {/* 4. Men's & Women's Collections */}
      <section className="py-16 sm:py-20 bg-[#F7F9FC] border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Men's Collection */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
                  Men&apos;s Collection
                </p>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733]">
                  Handcrafted Palm Slippers, Slides &amp; Sandals
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo({ view: 'collection', filter: 'men' })}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#102E70] hover:text-[#96721F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Men&apos;s Collection</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {menFeatured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>

          {/* Women's Collection */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
                  Women&apos;s Collection
                </p>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733]">
                  Quilted Slides &amp; Buckled Sandals
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo({ view: 'collection', filter: 'women' })}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#102E70] hover:text-[#96721F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Women&apos;s Collection</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {womenFeatured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals Section */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#102E70]">
                New Arrivals
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733]">
                Fresh from the Atelier
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo({ view: 'collection', filter: 'new-arrivals' })}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#102E70] hover:text-[#96721F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All New Arrivals</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Special Offers Section — Only displays active discounts when entered */}
      <section className="py-16 sm:py-20 bg-[#F7F9FC] border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
                Special Offers
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733]">
                Atelier Offers &amp; Promotions
              </h2>
            </div>
            <div className="flex items-center gap-4">
              {specialOffers.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'special-offers' })}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#102E70] hover:text-[#96721F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>See All Offers</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {specialOffers.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              {specialOffers.map((product) => {
                const summary = getDisplayPricingSummary(product.pricing);
                return (
                  <article
                    key={product.id}
                    onClick={() => openProduct(product.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openProduct(product.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className="group bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(16,46,112,0.08)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102E70]"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden border-b border-slate-100">
                      <ProductVisual product={product} />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="uppercase tracking-wider text-slate-500">
                            {product.gender === 'men' ? 'Men' : 'Women'} ·{' '}
                            {formatSilhouetteLabel(product.silhouette)}
                          </span>
                          {summary.hasDiscount && (
                            <span className="font-semibold text-[#96721F] tabular-nums">
                              Save {formatNGN(summary.savingsAmount)}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 font-sans text-lg font-semibold text-[#0B1733] group-hover:text-[#102E70] transition-colors">
                          {product.name}
                        </h3>

                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div className="tabular-nums">
                          {summary.activePrice !== null && (
                            <span className="text-lg font-semibold text-[#102E70]">
                              {formatNGN(summary.activePrice)}
                            </span>
                          )}
                          {summary.hasDiscount && summary.regularPrice !== null && (
                            <span className="ml-2 text-sm text-slate-400 line-through">
                              {formatNGN(summary.regularPrice)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart({
                              product,
                              selectedSize:
                                product.availableSizes[
                                  Math.floor(product.availableSizes.length / 2)
                                ],
                              selectedLeather: product.leatherOptions[0],
                              orderMode: summary.primaryMode,
                            });
                          }}
                          className="px-4 py-2 min-h-[40px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                        >
                          Claim Offer
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 p-8 rounded-lg bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#0B1733]">
                  Direct Seasonal Offer Inquiries
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 max-w-xl">
                  No discounted pairs are currently listed. Ask {BRAND_CONTACT.handlerName} on
                  WhatsApp about current bundle pricing or bespoke offers, or add discounted prices
                  from the Admin Portal.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${BRAND_CONTACT.handlerName} (${BRAND_CONTACT.brandName}), I would like to ask about any current special offers.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-medium transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                  <span>Ask on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'manage-prices' })}
                  className="px-4 py-2.5 min-h-[44px] rounded-md border border-slate-200 hover:border-[#102E70] text-xs font-medium text-[#0B1733] cursor-pointer"
                >
                  Admin Portal
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
