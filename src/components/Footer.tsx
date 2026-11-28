import { Mail, MapPin, MessageCircle, Phone, Settings2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_CONTACT } from '../data/products';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { navigateTo, buildWhatsAppUrl, isAdminUser, newOrdersCount } = useStore();

  return (
    <footer className="bg-[#07132E] text-slate-200 border-t border-[#C59B38]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => navigateTo({ view: 'home' })}
              className="text-left cursor-pointer"
              aria-label="Back to BELLA FOOTWEARS home"
            >
              <BrandLogo size="md" showWordmark inverted />
            </button>

            <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-sm">
              {BRAND_CONTACT.brandName} ({BRAND_CONTACT.slogan}) — &ldquo;{BRAND_CONTACT.bagTagline}.&rdquo;
            </p>

            {/* Verified Social & Channel References */}
            <div className="mt-6 space-y-2 text-xs text-slate-300">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${BRAND_CONTACT.handlerName} (${BRAND_CONTACT.brandName}), I would like to connect.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat with ${BRAND_CONTACT.whatsappProfileName} on WhatsApp`}
                  className="inline-flex items-center gap-1.5 font-medium text-white hover:text-[#D8B458] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                  <span>WhatsApp ({BRAND_CONTACT.whatsappProfileName})</span>
                </a>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span>
                  Facebook: <strong className="text-white font-medium">{BRAND_CONTACT.facebookPageName}</strong>
                </span>
              </div>
              <p className="text-slate-400">
                Instagram samples: {BRAND_CONTACT.instagramMention}
              </p>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.15em] text-[#D8B458]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'home' })}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'men' })}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Men&apos;s Footwear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'women' })}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Women&apos;s Footwear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'new-arrivals' })}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'collection', filter: 'special-offers' })}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Special Offers
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details Column (Exact Screenshot Source of Truth) */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.15em] text-[#D8B458]">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#D8B458] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{BRAND_CONTACT.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#D8B458] shrink-0" aria-hidden="true" />
                <a
                  href={BRAND_CONTACT.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {BRAND_CONTACT.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#D8B458] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${BRAND_CONTACT.email}`}
                  className="hover:text-white transition-colors"
                >
                  {BRAND_CONTACT.email}
                </a>
              </li>
              <li className="pt-1 text-xs text-slate-400">
                Handler {BRAND_CONTACT.handlerName} · {BRAND_CONTACT.hours}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {BRAND_CONTACT.brandName} ({BRAND_CONTACT.slogan}). All
            rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo({ view: 'manage-prices' })}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#D8B458] transition-colors cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Admin Portal
                {isAdminUser && newOrdersCount > 0 ? ` (${newOrdersCount} new)` : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ view: 'contact' })}
              className="text-slate-300 hover:text-[#D8B458] transition-colors cursor-pointer"
            >
              Contact &amp; Sizing Inquiry
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
