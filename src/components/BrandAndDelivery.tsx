import { MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_CONTACT, BRAND_SHOWCASE_IMAGE_SRC } from '../data/products';
import { BrandLogo } from './BrandLogo';

const CONFIDENCE_PILLARS = [
  {
    index: '01.',
    title: 'Real Craft & Materials',
    body: 'Handcrafted palm slippers, quilted and smooth leather slides, cork-bed designs, and buckled sandals made with clean finishing.',
  },
  {
    index: '02.',
    title: 'Ready-Made & Bespoke Options',
    body: 'Select standard EU sizes or request bespoke measurements tailored to your foot length and instep preference.',
  },
  {
    index: '03.',
    title: 'Signature Bella Packaging',
    body: 'Every pair is presented in our royal blue and gold Bella shoes (bespoke.) branded bag.',
  },
  {
    index: '04.',
    title: 'Direct Care via WhatsApp',
    body: `Speak directly with Handler ${BRAND_CONTACT.handlerName} on ${BRAND_CONTACT.phoneDisplay} for sizing confirmation and orders.`,
  },
];

export function BrandAndDelivery() {
  const { navigateTo, buildWhatsAppUrl } = useStore();

  const orderInquiryUrl = buildWhatsAppUrl(
    `Hello ${BRAND_CONTACT.handlerName} (${BRAND_CONTACT.brandName}), I would like to inquire about ordering and delivery from ${BRAND_CONTACT.location}.`
  );

  return (
    <>
      {/* 7. Brand Confidence Section */}
      <section className="py-16 sm:py-20 bg-[#0B1D47] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-4">
                <BrandLogo size="lg" showWordmark={false} inverted />
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#D8B458]">
                    The Bespoke Standard
                  </p>
                  <p className="mt-1 font-display text-xl italic text-white/95">
                    &ldquo;{BRAND_CONTACT.bagTagline}&rdquo;
                  </p>
                </div>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
                Crafted with Pride, Presented with Distinction.
              </h2>

              <div className="rounded-lg overflow-hidden border border-white/15 aspect-[4/3]">
                <img
                  src={BRAND_SHOWCASE_IMAGE_SRC}
                  alt="Quilted black and cognac leather slides with official Bella shoes bespoke royal blue and gold bags"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'all' })}
                  className="px-5 py-2.5 min-h-[44px] rounded-md bg-[#C59B38] hover:bg-[#D8B458] text-[#07132E] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Browse Full Collection
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {CONFIDENCE_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="p-6 rounded-lg bg-[#102E70]/60 border border-white/15"
                >
                  <span className="text-xs font-semibold tracking-wider text-[#D8B458]">
                    {pillar.index}
                  </span>
                  <h3 className="mt-2 font-sans text-base font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200/85">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Business Location & Direct Order Coordination (Exact screenshot location only) */}
      <section className="py-16 sm:py-20 bg-[#F7F9FC] border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
                Location &amp; Order Coordination
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733] text-balance">
                Based in {BRAND_CONTACT.location}.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600 max-w-2xl">
                BELLA FOOTWEARS operates from {BRAND_CONTACT.location} ({BRAND_CONTACT.hours}).
                Delivery arrangements and dispatch options are confirmed directly with Handler{' '}
                {BRAND_CONTACT.handlerName} when you place your order.
              </p>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-4">
              <div className="flex items-center gap-2.5 text-[#102E70]">
                <MapPin className="h-4 w-4 text-[#96721F]" aria-hidden="true" />
                <span className="text-sm font-semibold">{BRAND_CONTACT.location}</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Have a question about sizing, samples, or delivery to your area? Message us directly
                on WhatsApp to confirm details before dispatch.
              </p>
              <a
                href={orderInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-medium transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                <span>Chat on WhatsApp ({BRAND_CONTACT.phoneDisplay})</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
