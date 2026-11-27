import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-black/[0.08] bg-[#F1EFE9] text-[#4C4943]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-3">
          <Link
            to="/"
            aria-label="Flint To Flare Home"
            className="inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D19] transition-opacity hover:opacity-90"
          >
            <img
              src="/assets/aistudio/Flint_to_Flare-LOGO_e046ff3f.png"
              alt="Flint To Flare"
              width={1774}
              height={887}
              className="h-24 sm:h-28 w-auto block object-contain"
            />
          </Link>
          <p className="text-sm leading-relaxed max-w-sm text-[#5E5A53]">
            Objects shaped by contrast—forged 18k vermeil jewellery, sand-cast
            brass and travertine for quiet interiors, and raw T700 carbon
            pickleball gear.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h3 className="text-xs font-semibold tracking-wider text-[#141413]">
            Collections
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/shop/jewellery" className="hover:text-[#B85D19] transition-colors">
                Jewellery (Women’s &amp; Unisex)
              </Link>
            </li>
            <li>
              <Link to="/shop/home-goods" className="hover:text-[#B85D19] transition-colors">
                Home Goods
              </Link>
            </li>
            <li>
              <Link to="/shop/pickleball" className="hover:text-[#B85D19] transition-colors">
                Pickleball Equipment
              </Link>
            </li>
            <li>
              <Link to="/atelier" className="hover:text-[#B85D19] transition-colors">
                Interactive 3D Atelier
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <h3 className="text-xs font-semibold tracking-wider text-[#141413]">
            Studio &amp; Dispatch
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/about" className="hover:text-[#B85D19] transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#B85D19] transition-colors">
                Contact Us
              </Link>
            </li>
          </ul>
          <p className="text-sm text-[#5E5A53] leading-relaxed pt-1">
            Complimentary tracked dispatch on orders over $200. Cash on Delivery
            and card checkout available across all collections.
          </p>
          <p className="text-xs text-[#78746C] pt-1">
            © {new Date().getFullYear()} Flint To Flare Studio. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
