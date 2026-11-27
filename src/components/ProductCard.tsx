import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { Product } from '../types/store';
import { formatCurrency } from '../utils/catalog';
import { useCart } from '../context/CartContext';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  return (
    <article className="group product-card-surface flex flex-col bg-white border border-black/[0.08] overflow-hidden">
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE6] block"
        aria-label={`View ${product.name}`}
      >
        <div className={`w-full h-full ${product.imageCropClass ?? ''}`}>
          <ResilientImage
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover product-card-media ${product.imagePosition ?? 'object-center'}`}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#6B6760]">
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{product.audienceLabel}</span>
            {product.editionNote ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#B85D19] font-medium">{product.editionNote}</span>
              </>
            ) : null}
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block text-[16px] font-semibold leading-snug text-[#141413] group-hover:text-[#B85D19] transition-colors"
          >
            {product.name}
          </Link>

          <p className="text-[13px] text-[#5E5A53] line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-black/[0.06]">
          <span className="font-mono text-[15px] font-medium text-[#141413] tabular-nums">
            {formatCurrency(product.price)}
          </span>

          <button
            type="button"
            onClick={() => addToCart(product)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#141413] bg-[#F3F0EA] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>
    </article>
  );
}
