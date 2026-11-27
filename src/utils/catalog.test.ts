import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import { getCatalogResponse } from '../server/catalog';
import {
  calculateCartSummary,
  fetchCatalogProducts,
  filterProducts,
  FREE_SHIPPING_THRESHOLD,
  getSkeletonCountForCategory,
  sortProducts,
  STANDARD_SHIPPING_FEE,
  validateCheckoutForm,
} from './catalog';

test('filterProducts filters by category and audience accurately', () => {
  const jewellery = filterProducts(PRODUCTS, { category: 'jewellery' });
  assert.equal(jewellery.length, 4);

  const womensJewellery = filterProducts(PRODUCTS, {
    category: 'jewellery',
    audience: 'women',
  });
  assert.equal(womensJewellery.length, 3);

  const pickleball = filterProducts(PRODUCTS, { category: 'pickleball' });
  assert.equal(pickleball.length, 3);

  const homeGoods = filterProducts(PRODUCTS, { category: 'home-goods' });
  assert.equal(homeGoods.length, 2);
});

test('filterProducts matches search query case-insensitively', () => {
  const carbonResults = filterProducts(PRODUCTS, {
    category: 'all',
    searchQuery: 'T700',
  });
  assert.equal(carbonResults.length, 1);
  assert.equal(carbonResults[0]?.slug, 'apex-t700-carbon-paddle');
});

test('sortProducts orders prices ascending and descending without mutating input', () => {
  const originalFirst = PRODUCTS[0]?.id;
  const asc = sortProducts(PRODUCTS, 'price-asc');
  const desc = sortProducts(PRODUCTS, 'price-desc');

  assert.equal(PRODUCTS[0]?.id, originalFirst);
  assert.ok(asc[0]!.price <= asc[asc.length - 1]!.price);
  assert.ok(desc[0]!.price >= desc[desc.length - 1]!.price);
});

test('getCatalogResponse returns filtered and sorted catalog data', () => {
  const response = getCatalogResponse(
    new URLSearchParams({
      category: 'jewellery',
      audience: 'women',
      sortBy: 'price-asc',
    }),
  );

  assert.equal(response.total, 3);
  assert.equal(response.products.length, 3);
  assert.ok(
    response.products[0]!.price <= response.products[response.products.length - 1]!.price,
  );
  assert.ok(response.products.every((product) => product.audience === 'women'));
});

test('calculateCartSummary computes subtotal, shipping threshold, and totals', () => {
  const empty = calculateCartSummary([]);
  assert.equal(empty.itemCount, 0);
  assert.equal(empty.total, 0);

  const underThreshold = calculateCartSummary([
    {
      productId: 'p1',
      slug: 'p1',
      name: 'Vessel',
      categoryLabel: 'Home Goods',
      price: 128,
      image: '/x.jpg',
      variantId: 'v1',
      variantLabel: 'Brass',
      quantity: 1,
    },
  ]);
  assert.equal(underThreshold.subtotal, 128);
  assert.equal(underThreshold.shippingFee, STANDARD_SHIPPING_FEE);
  assert.equal(underThreshold.total, 128 + STANDARD_SHIPPING_FEE);
  assert.equal(underThreshold.remainingForFreeShipping, FREE_SHIPPING_THRESHOLD - 128);
  assert.equal(underThreshold.qualifiesForFreeShipping, false);

  const freeShipping = calculateCartSummary([
    {
      productId: 'p2',
      slug: 'p2',
      name: 'Paddle',
      categoryLabel: 'Pickleball',
      price: 210,
      image: '/y.jpg',
      variantId: 'v2',
      variantLabel: '16mm',
      quantity: 1,
    },
  ]);
  assert.equal(freeShipping.shippingFee, 0);
  assert.equal(freeShipping.total, 210);
  assert.equal(freeShipping.qualifiesForFreeShipping, true);
});

test('validateCheckoutForm rejects empty fields and accepts valid input', () => {
  const invalid = validateCheckoutForm({
    fullName: '',
    email: 'not-an-email',
    phone: '123',
    address: 'ab',
    city: '',
    postalCode: '',
    paymentMethod: 'cod',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.city);
  assert.ok(invalid.errors.postalCode);

  const valid = validateCheckoutForm({
    fullName: 'Maya Lin',
    email: 'maya@example.com',
    phone: '+1 415 555 0192',
    address: '742 Valencia Street',
    city: 'San Francisco',
    postalCode: '94110',
    paymentMethod: 'cod',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('getSkeletonCountForCategory maps each collection to balanced grid counts', () => {
  assert.equal(getSkeletonCountForCategory('all'), 6);
  assert.equal(getSkeletonCountForCategory('jewellery'), 4);
  assert.equal(getSkeletonCountForCategory('pickleball'), 3);
  assert.equal(getSkeletonCountForCategory('home-goods'), 2);
});

test('fetchCatalogProducts passes filters, handles server errors, and supports abort', async () => {
  let requestedUrl = '';
  const mockFetcher: typeof fetch = async (input) => {
    requestedUrl = String(input);
    return new Response(
      JSON.stringify({ products: PRODUCTS.slice(0, 2) }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const results = await fetchCatalogProducts(
    {
      category: 'jewellery',
      audience: 'women',
      searchQuery: 'vermeil',
      sortBy: 'price-asc',
      minDelayMs: 0,
    },
    mockFetcher,
  );
  assert.equal(results.length, 2);
  assert.ok(requestedUrl.includes('category=jewellery'));
  assert.ok(requestedUrl.includes('audience=women'));
  assert.ok(requestedUrl.includes('q=vermeil'));
  assert.ok(requestedUrl.includes('sortBy=price-asc'));

  const errorFetcher: typeof fetch = async () =>
    new Response('Server error', { status: 500 });
  await assert.rejects(
    () =>
      fetchCatalogProducts(
        { category: 'all', minDelayMs: 0 },
        errorFetcher,
      ),
    /Unable to load catalog \(500\)/,
  );

  const controller = new AbortController();
  const pending = fetchCatalogProducts(
    { category: 'all', minDelayMs: 500, signal: controller.signal },
    mockFetcher,
  );
  controller.abort();
  await assert.rejects(() => pending, (err: Error) => err.name === 'AbortError');
});

