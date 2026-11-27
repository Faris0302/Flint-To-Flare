import { PRODUCTS } from '../data/products';
import type { AudienceFocus, CategorySlug, SortOption } from '../types/store';
import { filterProducts, sortProducts } from '../utils/catalog';

export function getCatalogResponse(params: URLSearchParams) {
  const rawCategory = params.get('category') ?? 'all';
  const category: CategorySlug =
    rawCategory === 'jewellery' ||
    rawCategory === 'home-goods' ||
    rawCategory === 'pickleball'
      ? rawCategory
      : 'all';

  const rawAudience = params.get('audience') ?? 'all';
  const audience: AudienceFocus =
    rawAudience === 'women' || rawAudience === 'unisex' ? rawAudience : 'all';

  const rawSort = params.get('sortBy') ?? 'featured';
  const sortBy: SortOption =
    rawSort === 'price-asc' || rawSort === 'price-desc' ? rawSort : 'featured';

  const filtered = filterProducts(PRODUCTS, {
    category,
    audience: category === 'jewellery' ? audience : 'all',
    searchQuery: params.get('q') ?? '',
  });
  const products = sortProducts(filtered, sortBy);

  return {
    products,
    total: products.length,
  };
}
