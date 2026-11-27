import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, MessageSquare, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const NAV_ITEMS = [
  { to: '/shop', label: 'Shop All' },
  { to: '/shop/jewellery', label: 'Jewellery' },
  { to: '/shop/home-goods', label: 'Home Goods' },
  { to: '/shop/pickleball', label: 'Pickleball' },
  { to: '/atelier', label: '3D Atelier' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

interface NavbarProps {
  onOpenConcierge: () => void;
}

export function Navbar({ onOpenConcierge }: NavbarProps) {
  const { summary, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 border-b border-black/[0.08]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-[70px] flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Brand Emblem Logo */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Flint To Flare Home"
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D19] transition-opacity hover:opacity-90"
        >
          <img
            src="/assets/aistudio/Flint_to_Flare-LOGO_e046ff3f.png"
            alt="Flint To Flare"
            width={1774}
            height={887}
            className="h-[64px] w-[131px] block object-contain"
          />
        </Link>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-[#4C4943]"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/shop'}
              className={({ isActive }) =>
                `nav-link-underline whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-[#141413] font-semibold' : 'hover:text-[#141413]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Concierge + Bag + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenConcierge}
            aria-label="Open Studio Concierge chat"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141413] border border-black/15 bg-white hover:border-[#B85D19] hover:text-[#B85D19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Concierge</span>
          </button>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping bag (${summary.itemCount} items)`}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="tabular-nums">Bag ({summary.itemCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#141413] border border-black/10 bg-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-black/[0.08] bg-[#F8F7F4] px-4 py-4 flex flex-col gap-3"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/shop'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `py-2 text-sm font-medium border-b border-black/[0.05] ${
                  isActive ? 'text-[#B85D19] font-semibold' : 'text-[#141413]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
