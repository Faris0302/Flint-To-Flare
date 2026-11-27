import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Box } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import type { CategorySlug } from '../types/store';
import { filterProducts } from '../utils/catalog';
import { HeroVideoBackdrop } from '../components/HeroVideoBackdrop';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HERO_POSTER = '/src/assets/images/hero_flint_flare_editorial_1795765563223.jpg';

const FILTER_TABS: { slug: CategorySlug; label: string }[] = [
  { slug: 'all', label: 'All Pieces' },
  { slug: 'jewellery', label: 'Jewellery' },
  { slug: 'home-goods', label: 'Home Goods' },
  { slug: 'pickleball', label: 'Pickleball' },
];

const CRAFT_PILLARS = [
  {
    index: '01',
    title: 'Jewellery — Women’s & Unisex',
    detail:
      'Sculpted 18k gold vermeil hoops, planished collarbone arcs, and faceted onyx signets cast with quiet permanence.',
    to: '/shop/jewellery',
    cta: 'Shop Jewellery',
    image: '/src/assets/images/jewellery_pendant_earrings_1795765563908.jpg',
  },
  {
    index: '02',
    title: 'Home Goods — Brass & Stone',
    detail:
      'Sand-cast fluted candlesticks, unfilled travertine trays, and wheel-thrown stoneware crafted for calm rooms.',
    to: '/shop/home-goods',
    cta: 'Shop Home Goods',
    image: '/src/assets/images/home_brass_vessel_1795765563969.jpg',
  },
  {
    index: '03',
    title: 'Pickleball — Raw T700 Carbon',
    detail:
      'Thermoformed 16 mm honeycomb paddles, 40-hole outdoor balls, and waxed-canvas court slings balanced for spin.',
    to: '/shop/pickleball',
    cta: 'Shop Pickleball',
    image: '/src/assets/images/sports_pickleball_paddle_1795765564894.jpg',
  },
];

export function HomePage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategorySlug>('all');

  const visibleProducts = useMemo(() => {
    const filtered = filterProducts(PRODUCTS, { category: activeCategory });
    return activeCategory === 'all'
      ? filtered.filter((p) => p.featured).slice(0, 6)
      : filtered.slice(0, 6);
  }, [activeCategory]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.hero-stagger',
          { y: 18, opacity: 0.9 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
          },
        );

        gsap.fromTo(
          '.craft-pillar-card',
          { y: 28, opacity: 0.85 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.14,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.craft-section',
              start: 'top 78%',
              once: true,
            },
          },
        );

        gsap.fromTo(
          '.craft-progress-line',
          { scaleX: 0.15 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.craft-section',
              start: 'top 80%',
              end: 'bottom 55%',
              scrub: 0.5,
            },
          },
        );
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="w-full">
      {/* 1. Storefront Hero with HTML5 Video Backdrop */}
      <section className="relative min-h-[600px] lg:min-h-[680px] flex items-center overflow-hidden bg-[#141413]">
        <HeroVideoBackdrop posterSrc={HERO_POSTER} />

        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6 text-white">
            <p className="hero-stagger text-xs font-medium tracking-widest text-[#F0C89B]">
              Jewellery · Home Objects · Pickleball Equipment
            </p>

            <h1 className="hero-stagger font-display text-[clamp(2.65rem,5vw,4.35rem)] font-semibold leading-[1.04] tracking-tight text-white">
              Raw mineral weight, finished for daily motion.
            </h1>

            <p className="hero-stagger text-base sm:text-[17px] text-white/85 leading-relaxed max-w-xl">
              Flint To Flare bridges women’s and unisex fine jewellery, cast-brass
              home goods, and tournament-grade raw T700 carbon pickleball gear in
              one material-driven collection.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B85D19] hover:bg-[#9D4D12] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/atelier"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Box className="w-4 h-4" />
                <span>Inspect in 3D Atelier</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid with Interactive Category Filter */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-black/[0.08] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#6B6760]">
              Curated Release · Autumn / Court Season
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413]">
              Featured Collection
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter featured products by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6]"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.slug)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#141413] text-white'
                      : 'text-[#4C4943] hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="flex justify-center pt-2">
          <Link
            to={activeCategory === 'all' ? '/shop' : `/shop/${activeCategory}`}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold text-[#141413] border border-black/20 hover:bg-[#141413] hover:text-white transition-colors"
          >
            <span>View Full Catalog ({PRODUCTS.length} Pieces)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 3. GSAP ScrollTrigger Craftsmanship & Category Pillars */}
      <section className="craft-section bg-[#EFECE6] border-y border-black/[0.08] py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-[#B85D19]">
              Material Discipline
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413]">
              Three disciplines shaped from stone, brass, and carbon.
            </h2>
            <div className="h-[2px] w-full bg-black/10 overflow-hidden pt-0">
              <div className="craft-progress-line h-full w-full bg-[#B85D19] origin-left" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {CRAFT_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="craft-pillar-card flex flex-col bg-[#F8F7F4] border border-black/[0.08]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E5E0D6]">
                  <ResilientImage
                    src={pillar.image}
                    alt={pillar.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <span className="font-mono text-xs text-[#6B6760]">
                      {pillar.index}
                    </span>
                    <h3 className="text-lg font-semibold text-[#141413]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#5E5A53] leading-relaxed">
                      {pillar.detail}
                    </p>
                  </div>
                  <Link
                    to={pillar.to}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B85D19] hover:text-[#141413] transition-colors"
                  >
                    <span>{pillar.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive 3D Atelier Invitation */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-20">
        <div className="bg-[#161514] text-white p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-medium text-[#F0C89B]">
              Interactive WebGL Studio
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              Examine every bevel, honeycomb core, and bezel setting in 3D.
            </h2>
            <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
              Orbit our signet ring, fluted cast-brass taper vessel, and T700
              carbon pickleball paddle in real time—switch metallic finishes and
              expand exploded assembly layers before ordering.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/atelier"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B85D19] hover:bg-[#9D4D12] transition-colors whitespace-nowrap shrink-0"
            >
              <Box className="w-4 h-4" />
              <span>Launch 3D Atelier</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
