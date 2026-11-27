import type {
  AudienceFocus,
  CartItem,
  CategorySlug,
  CheckoutFormState,
  Product,
  SortOption,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 200;
export const STANDARD_SHIPPING_FEE = 14;

export function filterProducts(
  products: Product[],
  options: {
    category: CategorySlug;
    audience?: AudienceFocus;
    searchQuery?: string;
  },
): Product[] {
  const query = (options.searchQuery ?? '').trim().toLowerCase();
  const audience = options.audience ?? 'all';

  return products.filter((product) => {
    if (options.category !== 'all' && product.category !== options.category) {
      return false;
    }

    if (audience !== 'all' && product.audience !== audience) {
      return false;
    }

    if (query.length > 0) {
      const haystack = [
        product.name,
        product.categoryLabel,
        product.material,
        product.shortDescription,
        product.audienceLabel,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

export function sortProducts(products: Product[], sortBy: SortOption): Product[] {
  const copy = [...products];
  if (sortBy === 'price-asc') {
    return copy.sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'price-desc') {
    return copy.sort((a, b) => b.price - a.price);
  }
  return copy.sort((a, b) => Number(b.featured) - Number(a.featured));
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  remainingForFreeShipping: number;
  qualifiesForFreeShipping: boolean;
}

export function calculateCartSummary(items: CartItem[]): CartSummary {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shippingFee = subtotal === 0 || qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const remainingForFreeShipping =
    subtotal === 0 ? FREE_SHIPPING_THRESHOLD : Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    shippingFee,
    total,
    remainingForFreeShipping,
    qualifiesForFreeShipping,
  };
}

export type CheckoutFieldErrors = Partial<Record<keyof CheckoutFormState, string>>;

export function validateCheckoutForm(form: CheckoutFormState): {
  valid: boolean;
  errors: CheckoutFieldErrors;
} {
  const errors: CheckoutFieldErrors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const digitsOnly = form.phone.replace(/\D/g, '');
  if (digitsOnly.length < 7) {
    errors.phone = 'Please enter a valid contact phone number.';
  }

  if (form.address.trim().length < 5) {
    errors.address = 'Please enter your street delivery address.';
  }

  if (form.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (form.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a valid postal or ZIP code.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(0)}`;
}

export function getSkeletonCountForCategory(category: CategorySlug): number {
  switch (category) {
    case 'jewellery':
      return 4;
    case 'pickleball':
      return 3;
    case 'home-goods':
      return 2;
    case 'all':
    default:
      return 6;
  }
}

export interface FetchCatalogOptions {
  category: CategorySlug;
  audience?: AudienceFocus;
  searchQuery?: string;
  sortBy?: SortOption;
  minDelayMs?: number;
  signal?: AbortSignal;
}

export async function fetchCatalogProducts(
  options: FetchCatalogOptions,
  fetcher: typeof fetch = fetch,
): Promise<Product[]> {
  const {
    category,
    audience = 'all',
    searchQuery = '',
    sortBy = 'featured',
    minDelayMs = 280,
    signal,
  } = options;

  if (signal?.aborted) {
    throw new DOMException('Catalog fetch aborted', 'AbortError');
  }

  const params = new URLSearchParams({
    category,
    audience,
    sortBy,
  });
  if (searchQuery.trim().length > 0) {
    params.set('q', searchQuery.trim());
  }

  const start = Date.now();
  const response = await fetcher(`/api/products?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Unable to load catalog (${response.status})`);
  }

  const data = (await response.json()) as { products?: Product[] };
  const products = Array.isArray(data.products) ? data.products : [];

  const elapsed = Date.now() - start;
  const remaining = minDelayMs - elapsed;
  if (remaining > 0) {
    await new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException('Catalog fetch aborted', 'AbortError'));
        return;
      }
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, remaining);
      function onAbort() {
        clearTimeout(timer);
        reject(new DOMException('Catalog fetch aborted', 'AbortError'));
      }
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  return products;
}

