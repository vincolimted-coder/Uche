import { Search, Settings2, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { getDisplayPricingSummary, hasAnyDiscount } from '../data/products';
import { SilhouetteType } from '../types/store';
import { ProductCard } from './ProductCard';

interface CollectionViewProps {
  initialFilter: 'all' | 'men' | 'women' | 'new-arrivals' | 'special-offers';
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function CollectionView({ initialFilter }: CollectionViewProps) {
  const { products, navigateTo } = useStore();
  const [silhouette, setSilhouette] = useState<'all' | SilhouetteType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');

  const sectionCopy = {
    all: {
      kicker: 'Complete Catalog',
      title: 'All Handcrafted Footwear',
      description:
        'Explore our full line of ready-made and bespoke palm slippers, leather slides, and buckled sandals.',
    },
    men: {
      kicker: "Men's Collection",
      title: "Men's Palm Slippers, Slides & Sandals",
      description:
        'Handcrafted leather slides, buckled palm slippers, and caged sandals built for everyday poise and traditional attire.',
    },
    women: {
      kicker: "Women's Collection",
      title: "Women's Slides & Buckled Sandals",
      description:
        'Quilted leather slides, cork-bed sandals, and platform silhouettes handcrafted for comfort and style.',
    },
    'new-arrivals': {
      kicker: 'New Arrivals',
      title: 'Recently Added to the Atelier',
      description:
        'Our latest releases photographed in-house—available in ready-made sizes and bespoke custom fits.',
    },
    'special-offers': {
      kicker: 'Special Offers',
      title: 'Discounted Atelier Pairs',
      description:
        'Products with active promotional pricing entered by the store owner appear here automatically.',
    },
  }[initialFilter];

  const categoryTabs: Array<{
    id: CollectionViewProps['initialFilter'];
    label: string;
  }> = [
    { id: 'all', label: 'All Styles' },
    { id: 'men', label: 'Men' },
    { id: 'women', label: 'Women' },
    { id: 'new-arrivals', label: 'New Arrivals' },
    { id: 'special-offers', label: 'Special Offers' },
  ];

  const silhouetteTabs: Array<{ id: 'all' | SilhouetteType; label: string }> = [
    { id: 'all', label: 'All Silhouettes' },
    { id: 'palm-slippers', label: 'Palm Slippers' },
    { id: 'slides', label: 'Slides' },
    { id: 'sandals', label: 'Sandals' },
    { id: 'loafers', label: 'Loafers' },
    { id: 'oxfords', label: 'Oxfords' },
  ];

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const base = products.filter((p) => {
      if (initialFilter === 'men' && p.gender !== 'men') return false;
      if (initialFilter === 'women' && p.gender !== 'women') return false;
      if (initialFilter === 'new-arrivals' && !p.isNewArrival) return false;
      if (initialFilter === 'special-offers' && !hasAnyDiscount(p.pricing)) return false;

      if (silhouette !== 'all' && p.silhouette !== silhouette) return false;

      if (query) {
        const haystack = `${p.name} ${p.leatherFinish} ${p.description} ${p.silhouette}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...base].sort((a, b) => {
        const pa = getDisplayPricingSummary(a.pricing).activePrice ?? Number.MAX_SAFE_INTEGER;
        const pb = getDisplayPricingSummary(b.pricing).activePrice ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    }
    if (sortBy === 'price-desc') {
      return [...base].sort((a, b) => {
        const pa = getDisplayPricingSummary(a.pricing).activePrice ?? -1;
        const pb = getDisplayPricingSummary(b.pricing).activePrice ?? -1;
        return pb - pa;
      });
    }
    return base;
  }, [products, initialFilter, silhouette, sortBy, searchQuery]);

  const resetFilters = () => {
    setSilhouette('all');
    setSortBy('featured');
    setSearchQuery('');
    navigateTo({ view: 'collection', filter: 'all' });
  };

  return (
    <section className="py-12 sm:py-16 bg-[#F7F9FC] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
              {sectionCopy.kicker}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#0B1733] text-balance">
              {sectionCopy.title}
            </h1>
            <p className="mt-3 text-[15px] text-slate-600 max-w-2xl leading-relaxed">
              {sectionCopy.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateTo({ view: 'manage-prices' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-md bg-white border border-slate-200 hover:border-[#102E70] text-xs font-medium text-[#102E70] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5 text-[#96721F]" aria-hidden="true" />
            <span>Admin Portal</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="mt-6 flex flex-col gap-4 pb-8 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Primary Collection Tabs */}
            <div
              role="tablist"
              aria-label="Collection category"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-lg"
            >
              {categoryTabs.map((tab) => {
                const active = initialFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSilhouette('all');
                      navigateTo({ view: 'collection', filter: tab.id });
                    }}
                    className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#102E70] text-white'
                        : 'text-slate-600 hover:text-[#102E70] hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search
                  className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search slides, sandals..."
                  aria-label="Search footwear catalog"
                  className="w-full h-10 pl-9 pr-3 rounded-md bg-white border border-slate-200 text-sm text-[#0B1733] placeholder:text-slate-400 focus:outline-none focus:border-[#102E70]"
                />
              </div>

              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-10 px-3 rounded-md bg-white border border-slate-200 text-xs font-medium text-[#0B1733] focus:outline-none focus:border-[#102E70]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Silhouette Segmented Filter + Count */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {silhouetteTabs.map((tab) => {
                const active = silhouette === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSilhouette(tab.id)}
                    className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FBF5E6] border-[#C59B38] text-[#96721F]'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-500 tabular-nums">
              Showing {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'style' : 'styles'}
            </p>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-12 p-12 rounded-lg bg-white border border-slate-200 text-center max-w-lg mx-auto">
            <h2 className="font-display text-2xl font-semibold text-[#0B1733]">
              {initialFilter === 'special-offers'
                ? 'No Active Discounted Offers Yet'
                : 'No Matching Pairs Found'}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {initialFilter === 'special-offers'
                ? 'Discounted offers appear here as soon as discounted prices are entered in the Admin Portal.'
                : 'Try clearing your silhouette filter or search keyword to view our available pairs.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 min-h-[42px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                View All Styles
              </button>
              {initialFilter === 'special-offers' && (
                <button
                  type="button"
                  onClick={() => navigateTo({ view: 'manage-prices' })}
                  className="px-5 py-2.5 min-h-[42px] rounded-md border border-[#102E70] text-[#102E70] text-sm font-medium cursor-pointer"
                >
                  Open Admin Portal
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
