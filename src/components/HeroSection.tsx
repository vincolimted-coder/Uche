import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_CONTACT, HERO_IMAGE_SRC } from '../data/products';

export function HeroSection() {
  const { navigateTo } = useStore();
  const [heroError, setHeroError] = useState(false);

  return (
    <section className="relative bg-white border-b border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Headline, BESPOKE Slogan, Primary CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#96721F]">
                BELLA FOOTWEARS <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>{' '}
                <span className="text-[#102E70]">BESPOKE</span>
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.35rem,4vw,3.65rem)] font-semibold leading-[1.08] tracking-[-0.015em] text-[#0B1733] text-balance">
                Handcrafted Footwear, Built to Your Stride.
              </h1>

              <p className="mt-4 text-sm italic font-display text-[#96721F] text-lg">
                &ldquo;{BRAND_CONTACT.bagTagline}.&rdquo;
              </p>

              <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-slate-600 max-w-md">
                Signature palm slippers, leather slides, and buckled sandals crafted in{' '}
                {BRAND_CONTACT.location}—available ready-made or custom-lasted to your exact fit.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'men' })}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102E70]"
                >
                  <span>Shop Men</span>
                  <ArrowRight className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'women' })}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-md border border-[#102E70] text-[#102E70] hover:bg-[#F5F7FC] text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102E70]"
                >
                  <span>Shop Women</span>
                </button>
              </div>
            </div>

            {/* Quiet Unboxed Craft & Service Summary */}
            <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-semibold text-[#0B1733]">Ready-Made</p>
                <p className="mt-0.5 text-xs text-slate-500">Standard EU sizes</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0B1733]">Bespoke Fit</p>
                <p className="mt-0.5 text-xs text-slate-500">Custom measurements</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0B1733]">Location</p>
                <p className="mt-0.5 text-xs text-slate-500">{BRAND_CONTACT.location}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Real Handcrafted Footwear & Bella Packaging Photography */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[320px] sm:min-h-[420px] lg:max-h-[540px] rounded-lg overflow-hidden border border-slate-200 bg-[#F4F3EF]">
              {!heroError ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="Handcrafted black pebbled leather caged sandal on shoe last in front of Bella shoes bespoke packaging"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#0B1D47] to-[#102E70] text-white text-center">
                  <span className="font-display text-3xl font-semibold">BELLA FOOTWEARS</span>
                  <span className="mt-2 text-xs tracking-[0.2em] uppercase text-[#D8B458]">
                    BESPOKE
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#07132E]/65 to-transparent"
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-xs text-white/95">
                <span className="font-medium tracking-wide">
                  Hand-Lasted Craftsmanship · Bella Shoes (Bespoke.)
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'new-arrivals' })}
                  className="underline underline-offset-4 decoration-[#D8B458] hover:text-[#D8B458] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View New Arrivals
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
