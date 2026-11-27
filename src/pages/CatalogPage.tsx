import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, RefreshCw, Search } from 'lucide-react';
import { CATEGORY_INFO } from '../data/products';
import type { AudienceFocus, CategorySlug, Product, SortOption } from '../types/store';
import {
  fetchCatalogProducts,
  getSkeletonCountForCategory,
} from '../utils/catalog';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';

const CATEGORY_TABS: { slug: CategorySlug; label: string }[] = [
  { slug: 'all', label: 'All Collections' },
  { slug: 'jewellery', label: 'Jewellery' },
  { slug: 'home-goods', label: 'Home Goods' },
  { slug: 'pickleball', label: 'Pickleball' },
];

const AUDIENCE_TABS: { value: AudienceFocus; label: string }[] = [
  { value: 'all', label: 'All Fit' },
  { value: 'women', label: "Women's Variety" },
  { value: 'unisex', label: 'Unisex' },
];

export function CatalogPage() {
  const { category } = useParams<{ category?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const resolvedCategory: CategorySlug =
    category === 'jewellery' ||
    category === 'home-goods' ||
    category === 'pickleball'
      ? category
      : 'all';

  const [audience, setAudience] = useState<AudienceFocus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  // Allow deterministic testing override via ?delay=ms while defaulting to 350ms perceived fetch window
  const rawDelayParam = Number(searchParams.get('delay'));
  const fetchDelayMs =
    Number.isFinite(rawDelayParam) && rawDelayParam >= 0
      ? Math.min(rawDelayParam, 5000)
      : 350;

  useEffect(() => {
    if (resolvedCategory !== 'jewellery' && audience !== 'all') {
      setAudience('all');
    }
  }, [resolvedCategory, audience]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadCatalog = useCallback(
    (signal: AbortSignal) => {
      setIsLoading(true);
      setLoadError(null);

      fetchCatalogProducts({
        category: resolvedCategory,
        audience: resolvedCategory === 'jewellery' ? audience : 'all',
        searchQuery: debouncedQuery,
        sortBy,
        minDelayMs: fetchDelayMs,
        signal,
      })
        .then((items) => {
          if (!signal.aborted) {
            setProducts(items);
            setIsLoading(false);
          }
        })
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === 'AbortError') {
            return;
          }
          if (!signal.aborted) {
            setLoadError(
              err instanceof Error
                ? err.message
                : 'Unable to fetch catalog items right now.',
            );
            setIsLoading(false);
          }
        });
    },
    [resolvedCategory, audience, debouncedQuery, sortBy, fetchDelayMs],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadCatalog(controller.signal);
    return () => controller.abort();
  }, [loadCatalog, retryToken]);

  const skeletonCount = getSkeletonCountForCategory(resolvedCategory);

  const headingMeta =
    resolvedCategory === 'all'
      ? {
          title: 'All Collections',
          subtitle: 'Jewellery, Home Goods & Pickleball Equipment',
          description:
            'Every Flint To Flare release across sculpted precious metals, architectural home objects, and precision carbon court gear.',
        }
      : CATEGORY_INFO[resolvedCategory];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-10">
      {/* Header */}
      <header className="space-y-3 border-b border-black/[0.08] pb-8">
        <p className="text-xs font-medium text-[#B85D19]">
          {headingMeta.subtitle}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141413]">
          {headingMeta.title}
        </h1>
        <p className="text-sm sm:text-base text-[#5E5A53] max-w-2xl leading-relaxed">
          {headingMeta.description}
        </p>
      </header>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Product categories"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6]"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = resolvedCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() =>
                    navigate(tab.slug === 'all' ? '/shop' : `/shop/${tab.slug}`)
                  }
                  className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#141413] text-white'
                      : 'text-[#4C4943] hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {resolvedCategory === 'jewellery' ? (
            <div
              role="group"
              aria-label="Filter jewellery by fit"
              className="inline-flex items-center gap-1 p-1 bg-[#EFECE6]"
            >
              {AUDIENCE_TABS.map((tab) => {
                const active = audience === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAudience(tab.value)}
                    className={`px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#B85D19] text-white'
                        : 'text-[#4C4943] hover:text-[#141413]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <label htmlFor="catalog-search" className="sr-only">
              Search products
            </label>
            <Search className="w-4 h-4 text-[#6B6760] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search material or piece..."
              className="pl-9 pr-3 py-2 text-xs bg-white border border-black/15 text-[#141413] w-56"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="text-xs text-[#6B6760]">
              Sort
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 text-xs bg-white border border-black/15 text-[#141413] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count / Loading Placeholder */}
      <div className="min-h-5 flex items-center" role="status" aria-live="polite">
        {isLoading ? (
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-28 bg-[#EAE7E0] skeleton-shimmer"
            />
            <span className="sr-only">Loading collection pieces</span>
          </div>
        ) : loadError ? (
          <p className="text-xs text-[#A63A1E]">Unable to load catalog</p>
        ) : (
          <p className="text-xs text-[#6B6760] tabular-nums">
            Showing {products.length}{' '}
            {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        )}
      </div>

      {/* Skeleton Loading Grid, Error State, Product Grid, or Empty State */}
      {isLoading ? (
        <div
          aria-busy="true"
          data-testid="catalog-skeleton-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
        >
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <ProductCardSkeleton key={`skeleton-${index}`} />
          ))}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="bg-white border border-black/[0.08] py-16 px-6 text-center space-y-4"
        >
          <div className="inline-flex items-center justify-center w-10 h-10 bg-[#EFECE6] text-[#B85D19] mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <p className="font-display text-2xl text-[#141413]">
            Unable to load catalog pieces
          </p>
          <p className="text-sm text-[#5E5A53] max-w-md mx-auto">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => setRetryToken((n) => n + 1)}
            className="inline-flex items-center gap-2 mt-2 px-4 py-2 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      ) : products.length > 0 ? (
        <div
          aria-busy="false"
          data-testid="catalog-product-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-black/[0.08] py-16 px-6 text-center space-y-3">
          <p className="font-display text-2xl text-[#141413]">
            No matching pieces found
          </p>
          <p className="text-sm text-[#5E5A53]">
            Clear your search term or switch categories to view the full release.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setDebouncedQuery('');
              setAudience('all');
              navigate('/shop');
            }}
            className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
