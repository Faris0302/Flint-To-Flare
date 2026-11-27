export type CategorySlug = 'all' | 'jewellery' | 'home-goods' | 'pickleball';

export type AudienceFocus = 'all' | 'women' | 'unisex';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type AtelierModelId = 'ring' | 'vessel' | 'paddle';

export type AtelierFinishId = 'brass' | 'obsidian' | 'sterling';

export interface ProductVariant {
  id: string;
  label: string;
  swatchHex: string;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<CategorySlug, 'all'>;
  categoryLabel: string;
  audience: Exclude<AudienceFocus, 'all'>;
  audienceLabel: string;
  price: number;
  material: string;
  image: string;
  imagePosition?: string;
  imageCropClass?: string;
  featured: boolean;
  editionNote?: string;
  shortDescription: string;
  story: string;
  careNote: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  atelierModelId?: AtelierModelId;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  categoryLabel: string;
  price: number;
  image: string;
  imagePosition?: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
}

export type PaymentMethod = 'card' | 'cod';

export interface CheckoutFormState {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
}

export interface OrderConfirmation {
  orderNumber: string;
  customerName: string;
  total: number;
  itemCount: number;
  paymentMethod: PaymentMethod;
  estimatedDispatch: string;
}
