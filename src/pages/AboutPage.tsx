import { useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Box } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CRAFT_DISCIPLINES = [
  {
    index: '01',
    title: 'Jewellery — Women’s & Unisex',
    material: '18k Vermeil · 925 Sterling · Black Onyx',
    description:
      'Every ring, cuff, and collarbone arc starts as a hand-carved wax study. Our women’s pieces focus on fluid contour and comfortable weight, complemented by unisex signets with satin-brushed shoulders.',
  },
  {
    index: '02',
    title: 'Home Goods — Brass & Travertine',
    material: 'Sand-Cast Brass · Unfilled Stone · Stoneware',
    description:
      'We keep our architectural home objects unlacquered and honest. Sand-cast candlesticks pick up a quiet patina with use, while raw Roman travertine trays anchor everyday desk and entryway rituals.',
  },
  {
    index: '03',
    title: 'Pickleball — Raw T700 Carbon',
    material: 'Toray T700 · Polypropylene Honeycomb · Waxed Canvas',
    description:
      'Built with the same obsession for balance and surface texture as our metalwork—thermoformed 14 mm and 16 mm honeycomb cores paired with peel-ply raw carbon faces and durable court slings.',
  },
];

const LEADERSHIP_TEAM = [
  {
    name: 'Touha Mushir',
    role: 'Chief Executive Officer (CEO)',
    image: '/assets/aistudio/touha-ceo_341e0ac0.webp',
    alt: 'Touha Mushir, Chief Executive Officer of Flint To Flare',
    paragraphs: [
      "Touha Mushir leads Flint To Flare with a focus on strategic direction, business development, and long-term organizational growth. As Chief Executive Officer, Touha oversees the company's overall vision, guiding its operations, brand development, and commitment to delivering quality products and meaningful customer experiences.",
      'With an emphasis on innovation, leadership, and excellence, Touha is dedicated to building Flint To Flare into a distinctive brand that brings together fine jewellery, thoughtfully designed home goods, and premium pickleball equipment.',
    ],
    focus: 'Strategic Vision · Business Development · Brand Growth · Organizational Leadership',
  },
  {
    name: 'Nabiha',
    role: 'Chief Operating Officer (COO)',
    image: '/assets/aistudio/nabiha-coo_6d15469b.webp',
    alt: 'Nabiha, Chief Operating Officer of Flint To Flare',
    paragraphs: [
      "Nabiha serves as Chief Operating Officer at Flint To Flare, overseeing the company's operational direction and supporting the effective execution of its business objectives. Her role focuses on operational coordination, organizational efficiency, and maintaining consistency across the company's business activities.",
      "Through a commitment to structured management, collaboration, and operational excellence, Nabiha contributes to translating the company's strategic vision into effective day-to-day execution while supporting its continued development.",
    ],
    focus: 'Operations Management · Business Coordination · Process Efficiency · Organizational Development',
  },
];

export function AboutPage() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.about-reveal',
          { y: 20, opacity: 0.9 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.about-disciplines',
              start: 'top 82%',
              once: true,
            },
          },
        );
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="w-full">
      {/* 1. Editorial Intro Split */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#B85D19]">
                About Flint To Flare
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.06] text-[#141413]">
                Objects forged from quiet mineral weight and active motion.
              </h1>
              <p className="text-base text-[#5E5A53] leading-relaxed">
                Flint To Flare began with a simple question: why should the
                objects you wear to dinner, set on your bedside table, and bring
                onto the pickleball court feel like they belong to completely
                different worlds?
              </p>
              <p className="text-base text-[#5E5A53] leading-relaxed">
                Our studio designs across three tactile disciplines—women’s and
                unisex fine jewellery, cast-metal and stone home goods, and raw
                carbon pickleball equipment. Each collection shares an emphasis
                on deliberate weight, muted finish contrast, and longevity.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-black/[0.08]">
              <div>
                <p className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                  2.5 μm
                </p>
                <p className="text-xs text-[#6B6760] mt-1">
                  18k gold vermeil thickness over solid 925 sterling
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                  T700
                </p>
                <p className="text-xs text-[#6B6760] mt-1">
                  Peel-ply raw carbon fiber paddle faces
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                  Small Batch
                </p>
                <p className="text-xs text-[#6B6760] mt-1">
                  Sand-cast brass and unfilled travertine runs
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-full min-h-[340px] lg:min-h-[460px] bg-[#EFECE6] overflow-hidden border border-black/[0.08]">
              <ResilientImage
                src="/src/assets/images/hero_flint_flare_editorial_1795765563223.jpg"
                alt="Flint To Flare jewellery, brass homeware, and carbon pickleball paddle arranged on natural stone"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Material Disciplines */}
      <section className="about-disciplines bg-[#EFECE6] border-y border-black/[0.08] py-16 sm:py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-medium text-[#B85D19]">
              Studio Craft
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413]">
              Three lines bound by one material standard.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {CRAFT_DISCIPLINES.map((item) => (
              <article
                key={item.index}
                className="about-reveal bg-[#F8F7F4] border border-black/[0.08] p-7 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <span className="font-mono text-xs text-[#6B6760]">
                    {item.index}
                  </span>
                  <h3 className="text-lg font-semibold text-[#141413]">
                    {item.title}
                  </h3>
                  <p className="text-xs font-medium text-[#B85D19]">
                    {item.material}
                  </p>
                  <p className="text-sm text-[#5E5A53] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Executive Leadership */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-16 sm:pt-20 pb-4 space-y-10">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-medium text-[#B85D19]">
            Leadership
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413]">
            Guided by strategic vision and operational excellence.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {LEADERSHIP_TEAM.map((leader) => (
            <article
              key={leader.name}
              className="bg-[#EFECE6]/55 border border-black/[0.08] grid grid-cols-1 sm:grid-cols-12 overflow-hidden"
            >
              <div className="sm:col-span-5 aspect-[3/4] sm:aspect-auto bg-[#EFECE6] overflow-hidden border-b sm:border-b-0 sm:border-r border-black/[0.08]">
                <img
                  src={leader.image}
                  alt={leader.alt}
                  width={1086}
                  height={1448}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-[#B85D19]">
                      {leader.role}
                    </p>
                    <h3 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#141413] mt-1">
                      {leader.name}
                    </h3>
                  </div>

                  {leader.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-sm text-[#5E5A53] leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="pt-4 border-t border-black/[0.08]">
                  <p className="text-[11px] font-semibold tracking-wide text-[#141413]">
                    Leadership Focus
                  </p>
                  <p className="text-xs text-[#6B6760] mt-1 leading-relaxed">
                    {leader.focus}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Visual Proof Pair & Atelier Link */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          <div className="space-y-3">
            <div className="aspect-[4/3] bg-[#EFECE6] overflow-hidden border border-black/[0.08]">
              <ResilientImage
                src="/src/assets/images/home_brass_vessel_1795765563969.jpg"
                alt="Sand-cast fluted brass taper holder and unfilled travertine tray"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-[#6B6760]">
              Home Goods · Unsealed sand-cast brass and honed travertine
            </p>
          </div>

          <div className="space-y-3">
            <div className="aspect-[4/3] bg-[#EFECE6] overflow-hidden border border-black/[0.08]">
              <ResilientImage
                src="/src/assets/images/sports_pickleball_paddle_1795765564894.jpg"
                alt="Raw T700 carbon fiber pickleball paddle and 40-hole court balls"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-[#6B6760]">
              Court Equipment · Thermoformed raw T700 carbon fiber &amp; 40-hole balls
            </p>
          </div>
        </div>

        <div className="bg-[#161514] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              Inspect finishes up close or talk directly with our studio.
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Rotate our signet ring, brass taper, and carbon paddle in the 3D
              Atelier, or write to us for sizing, care, and bulk club orders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/atelier"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 transition-colors whitespace-nowrap shrink-0"
            >
              <Box className="w-4 h-4" />
              <span>Open 3D Atelier</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-[#B85D19] hover:bg-[#9D4D12] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
