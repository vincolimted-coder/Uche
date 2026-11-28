import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_CONTACT } from '../data/products';
import { ActivePage } from '../types/store';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const {
    activePage,
    cartCount,
    announcementVisible,
    dismissAnnouncement,
    navigateTo,
    setIsBagOpen,
    isAdminUser,
    newOrdersCount,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ label: string; target: ActivePage; isActive: boolean }> = [
    {
      label: 'Home',
      target: { view: 'home' },
      isActive: activePage.view === 'home',
    },
    {
      label: 'Men',
      target: { view: 'collection', filter: 'men' },
      isActive: activePage.view === 'collection' && activePage.filter === 'men',
    },
    {
      label: 'Women',
      target: { view: 'collection', filter: 'women' },
      isActive: activePage.view === 'collection' && activePage.filter === 'women',
    },
    {
      label: 'New Arrivals',
      target: { view: 'collection', filter: 'new-arrivals' },
      isActive: activePage.view === 'collection' && activePage.filter === 'new-arrivals',
    },
    {
      label: 'Special Offers',
      target: { view: 'collection', filter: 'special-offers' },
      isActive: activePage.view === 'collection' && activePage.filter === 'special-offers',
    },
    {
      label: 'Contact',
      target: { view: 'contact' },
      isActive: activePage.view === 'contact',
    },
  ];

  const handleNavClick = (target: ActivePage) => {
    setMobileMenuOpen(false);
    navigateTo(target);
  };

  return (
    <>
      {announcementVisible && (
        <div className="bg-[#0B1D47] text-white border-b border-[#C59B38]/40">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <p className="text-xs tracking-wide text-slate-100 truncate">
              <span className="text-[#D8B458] font-semibold">BELLA FOOTWEARS · BESPOKE</span>
              <span className="mx-2 text-white/40" aria-hidden="true">
                ·
              </span>
              <span>
                {BRAND_CONTACT.location} · WhatsApp {BRAND_CONTACT.phoneDisplay} ({BRAND_CONTACT.hours})
              </span>
            </p>
            <button
              type="button"
              onClick={dismissAnnouncement}
              aria-label="Dismiss announcement"
              className="p-1 text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 h-16 sm:h-[72px] bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavClick({ view: 'home' })}
            className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#102E70] cursor-pointer"
            aria-label="BELLA FOOTWEARS Home"
          >
            <BrandLogo size="sm" showWordmark />
          </button>

          {/* Zone 2: Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#102E70] ${
                  item.isActive
                    ? 'text-[#102E70]'
                    : 'text-slate-600 hover:text-[#102E70]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#C59B38] transition-opacity duration-150 ${
                    item.isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action (Shopping Bag) + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102E70]"
            >
              <ShoppingBag className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
              <span>Bag</span>
              <span className="tabular-nums font-semibold text-[#D8B458]">
                ({cartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-md border border-slate-200 text-[#0B1733] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 shadow-lg">
            <nav
              aria-label="Mobile navigation"
              className="max-w-[1280px] mx-auto px-4 py-4 flex flex-col divide-y divide-slate-100"
            >
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.target)}
                  className={`py-3.5 text-left text-base font-medium flex items-center justify-between cursor-pointer ${
                    item.isActive ? 'text-[#102E70] font-semibold' : 'text-slate-700'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.isActive && (
                    <span className="text-xs text-[#96721F] font-medium">Current</span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick({ view: 'manage-prices' })}
                className="py-3.5 text-left text-sm font-medium text-[#102E70] flex items-center justify-between cursor-pointer"
              >
                <span>
                  Admin Portal (Owner)
                  {isAdminUser && newOrdersCount > 0 ? ` · ${newOrdersCount} new` : ''}
                </span>
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
