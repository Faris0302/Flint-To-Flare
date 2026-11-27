import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Box, Minus, Plus } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/catalog';
import { ResilientImage } from '../components/ResilientImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();

  const product = PRODUCTS.find((p) => p.slug === slug);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product && product.variants[0]) {
      setSelectedVariantId(product.variants[0].id);
      setQuantity(1);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-24 text-center space-y-4">
        <h1 className="font-display text-4xl text-[#141413]">
          Piece not found
        </h1>
        <p className="text-sm text-[#5E5A53]">
          This item may have moved or sold out of the current studio batch.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#141413]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Shop</span>
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id,
  ).slice(0, 3);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-20">
      <div className="space-y-8">
        <Link
          to={`/shop/${product.category}`}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#5E5A53] hover:text-[#141413] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {product.categoryLabel}</span>
        </Link>

        {/* Contiguous Purchase Module Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Gallery Left */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="aspect-[4/3] w-full bg-[#EFECE6] border border-black/[0.08] overflow-hidden">
              <ResilientImage
                src={product.image}
                alt={product.name}
                className={`w-full h-full object-cover ${product.imagePosition ?? 'object-center'}`}
              />
            </div>

            {product.atelierModelId ? (
              <div className="flex items-center justify-between bg-white border border-black/[0.08] px-5 py-3.5">
                <span className="text-xs text-[#4C4943]">
                  Available in our interactive WebGL geometry viewer
                </span>
                <Link
                  to={`/atelier?model=${product.atelierModelId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B85D19] hover:text-[#141413] transition-colors whitespace-nowrap shrink-0"
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>Inspect in 3D</span>
                </Link>
              </div>
            ) : null}
          </div>

          {/* Sticky Purchase Module Right */}
          <div className="lg:col-span-5 bg-white border border-black/[0.08] p-6 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-black/[0.06] pb-5">
              <div className="flex items-center gap-2 text-xs text-[#6B6760]">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.audienceLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.material}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] leading-tight">
                {product.name}
              </h1>

              <p className="font-mono text-xl font-medium text-[#141413] tabular-nums pt-1">
                {formatCurrency(product.price)}
              </p>
            </div>

            <p className="text-sm text-[#4C4943] leading-relaxed">
              {product.story}
            </p>

            {/* Variant Selector */}
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-[#141413]">
                Select Specification
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      aria-pressed={selected}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#141413] text-white border-[#141413]'
                          : 'bg-[#F8F7F4] text-[#4C4943] border-black/15 hover:border-black/40'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: variant.swatchHex }}
                        aria-hidden="true"
                      />
                      <span>{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Buy CTA */}
            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center border border-black/15 bg-[#F8F7F4]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 inline-flex items-center justify-center text-[#141413] hover:bg-black/5 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-mono tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-11 inline-flex items-center justify-center text-[#141413] hover:bg-black/5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product, activeVariant?.id, quantity)}
                className="flex-1 h-11 px-6 text-xs font-semibold text-white bg-[#B85D19] hover:bg-[#9D4D12] transition-colors cursor-pointer whitespace-nowrap"
              >
                Add to Bag — {formatCurrency(product.price * quantity)}
              </button>
            </div>

            {/* Technical Specs & Care */}
            <div className="pt-5 border-t border-black/[0.06] space-y-4">
              <dl className="space-y-2 text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="flex justify-between gap-4">
                    <dt className="text-[#6B6760]">{spec.label}</dt>
                    <dd className="font-mono text-[#141413] text-right tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="pt-3 border-t border-black/[0.06] text-xs text-[#5E5A53]">
                <span className="font-semibold text-[#141413]">Care: </span>
                {product.careNote}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {related.length > 0 ? (
        <section className="space-y-6 pt-8 border-t border-black/[0.08]">
          <h2 className="font-display text-3xl font-semibold text-[#141413]">
            More in {product.categoryLabel}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
