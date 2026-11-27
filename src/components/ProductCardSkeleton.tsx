export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="product-card-skeleton"
      className="flex flex-col bg-white border border-black/[0.08] overflow-hidden"
    >
      {/* 4:3 Media Placeholder matching ProductCard */}
      <div className="aspect-[4/3] w-full bg-[#EAE7E0] skeleton-shimmer" />

      {/* Content Placeholder matching ProductCard spacing */}
      <div className="flex flex-1 flex-col justify-between p-5 gap-4">
        <div className="space-y-2.5">
          {/* Category · Fit · Edition line */}
          <div className="flex items-center gap-2">
            <span className="h-3 w-16 bg-[#EAE7E0] skeleton-shimmer" />
            <span className="h-3 w-20 bg-[#EAE7E0] skeleton-shimmer" />
          </div>

          {/* Product Title */}
          <div className="h-5 w-4/5 bg-[#EAE7E0] skeleton-shimmer" />

          {/* Short Description (2 lines) */}
          <div className="space-y-1.5 pt-0.5">
            <div className="h-3.5 w-full bg-[#EAE7E0] skeleton-shimmer" />
            <div className="h-3.5 w-5/6 bg-[#EAE7E0] skeleton-shimmer" />
          </div>
        </div>

        {/* Footer matching Price + Add to Bag button */}
        <div className="flex items-center justify-between pt-3 border-t border-black/[0.06]">
          <div className="h-5 w-12 bg-[#EAE7E0] skeleton-shimmer" />
          <div className="h-8 w-24 bg-[#EAE7E0] skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
