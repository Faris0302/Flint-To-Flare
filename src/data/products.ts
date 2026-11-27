import type { Product } from '../types/store';

export const PRODUCTS: Product[] = [
  {
    id: 'ftf-jwl-01',
    slug: 'aurelia-onyx-signet',
    name: 'Aurelia Faceted Onyx Signet',
    category: 'jewellery',
    categoryLabel: 'Jewellery',
    audience: 'unisex',
    audienceLabel: 'Unisex',
    price: 245,
    material: '18k Vermeil & Black Onyx',
    image: '/src/assets/images/jewellery_signet_ring_1795765563730.jpg',
    imagePosition: 'object-center',
    featured: true,
    editionNote: 'Limited Run',
    shortDescription:
      'Hand-brushed 18k gold vermeil and sterling band anchoring a hand-cut octagonal black onyx cabochon.',
    story:
      'Cast using lost-wax moulds inspired by cleaved river flint, the Aurelia Signet pairs satin-brushed precious metal with a low-profile comfort interior for daily unisex wear.',
    careNote: 'Wipe with a dry chamois cloth after wear; avoid chlorinated pools.',
    atelierModelId: 'ring',
    variants: [
      { id: 'vermeil-6', label: '18k Vermeil · Size 6', swatchHex: '#C89B3C', inStock: true },
      { id: 'vermeil-8', label: '18k Vermeil · Size 8', swatchHex: '#C89B3C', inStock: true },
      { id: 'sterling-9', label: 'Sterling 925 · Size 9', swatchHex: '#C4C7CE', inStock: true },
    ],
    specs: [
      { label: 'Metal', value: 'Recycled 925 Sterling / 2.5um 18k Gold' },
      { label: 'Stone', value: '10 × 8 mm Faceted Natural Onyx' },
      { label: 'Weight', value: '11.4 g' },
    ],
  },
  {
    id: 'ftf-jwl-02',
    slug: 'crescent-hammered-collar',
    name: 'Solstice Hammered Crescent Necklace',
    category: 'jewellery',
    categoryLabel: 'Jewellery',
    audience: 'women',
    audienceLabel: "Women's",
    price: 195,
    material: '14k Solid Gold Fill',
    image: '/src/assets/images/jewellery_pendant_earrings_1795765563908.jpg',
    imagePosition: 'object-right',
    imageCropClass: 'scale-[1.32] origin-[82%_58%]',
    featured: true,
    editionNote: 'Signature Piece',
    shortDescription:
      'Planished crescent arc suspended on a fine diamond-cut cable chain that catches ambient light.',
    story:
      'Each crescent arc is individually planished with a steel rounding hammer so no two facets reflect identically. Designed to layer effortlessly above collarbones.',
    careNote: 'Store flat in the provided linen pouch when traveling.',
    variants: [
      { id: 'gold-16', label: '14k Gold · 16 in', swatchHex: '#D4A84F', inStock: true },
      { id: 'gold-18', label: '14k Gold · 18 in', swatchHex: '#D4A84F', inStock: true },
      { id: 'rose-16', label: 'Rose Vermeil · 16 in', swatchHex: '#C78A74', inStock: true },
    ],
    specs: [
      { label: 'Chain Length', value: '40.6 cm or 45.7 cm adjustable' },
      { label: 'Arc Span', value: '34 mm hand-hammered' },
      { label: 'Clasp', value: 'Custom spring ring' },
    ],
  },
  {
    id: 'ftf-jwl-03',
    slug: 'molten-twist-hoops',
    name: 'Flare Molten Twist Hoops',
    category: 'jewellery',
    categoryLabel: 'Jewellery',
    audience: 'women',
    audienceLabel: "Women's",
    price: 168,
    material: '18k Gold Over Sterling',
    image: '/src/assets/images/jewellery_pendant_earrings_1795765563908.jpg',
    imagePosition: 'object-left',
    imageCropClass: 'scale-[1.45] origin-[16%_46%]',
    featured: false,
    shortDescription:
      'Organic hollow-formed twist hoops balanced to feel weightless from morning studio hours to evening.',
    story:
      'Sculpted in soft jeweler wax before casting, these signature women’s hoops mirror the fluid crest of molten metal cooling against cold stone.',
    careNote: 'Clean gently with warm water and mild soap; pat dry.',
    variants: [
      { id: 'gold-22mm', label: 'Warm Gold · 22 mm', swatchHex: '#D4A84F', inStock: true },
      { id: 'gold-28mm', label: 'Warm Gold · 28 mm', swatchHex: '#D4A84F', inStock: true },
      { id: 'silver-22mm', label: 'Brushed Silver · 22 mm', swatchHex: '#C9CCD1', inStock: true },
    ],
    specs: [
      { label: 'Outer Diameter', value: '22 mm / 28 mm' },
      { label: 'Post Material', value: 'Hypoallergenic 14k Gold Post' },
      { label: 'Pair Weight', value: '5.8 g total' },
    ],
  },
  {
    id: 'ftf-jwl-04',
    slug: 'solitaire-bezel-band',
    name: 'Ember Bezel Stackable Ring',
    category: 'jewellery',
    categoryLabel: 'Jewellery',
    audience: 'women',
    audienceLabel: "Women's",
    price: 155,
    material: '18k Matte Gold & Spinel',
    image: '/src/assets/images/jewellery_signet_ring_1795765563730.jpg',
    imagePosition: 'object-right',
    imageCropClass: 'scale-[1.55] origin-[78%_52%]',
    featured: false,
    shortDescription:
      'Delicate satin-finished gold band cradling a rose-cut black spinel in a seamless rub-over bezel.',
    story:
      'Crafted primarily for women’s fine stacking sets, the snag-free bezel setting sits flush against neighboring bands or worn solo as a quiet statement.',
    careNote: 'Avoid abrasive cleaners to preserve the satin-matte finish.',
    atelierModelId: 'ring',
    variants: [
      { id: 'gold-5', label: 'Satin Gold · Size 5', swatchHex: '#D4A84F', inStock: true },
      { id: 'gold-6', label: 'Satin Gold · Size 6', swatchHex: '#D4A84F', inStock: true },
      { id: 'gold-7', label: 'Satin Gold · Size 7', swatchHex: '#D4A84F', inStock: true },
    ],
    specs: [
      { label: 'Band Width', value: '2.1 mm rounded profile' },
      { label: 'Center Stone', value: '4.5 mm Rose-Cut Black Spinel' },
      { label: 'Finish', value: 'Hand-applied satin grain' },
    ],
  },
  {
    id: 'ftf-hom-01',
    slug: 'fluted-brass-taper-vessel',
    name: 'Fluted Cast Brass Taper Holder',
    category: 'home-goods',
    categoryLabel: 'Home Goods',
    audience: 'unisex',
    audienceLabel: 'Home',
    price: 128,
    material: 'Solid Sand-Cast Brass',
    image: '/src/assets/images/home_brass_vessel_1795765563969.jpg',
    imagePosition: 'object-left',
    imageCropClass: 'scale-[1.45] origin-[16%_52%]',
    featured: true,
    editionNote: 'Small Batch',
    shortDescription:
      'Architectural sand-cast brass candlestick with radial fluting and weighted pedestal foot.',
    story:
      'Turned and fluted in a single heavy brass casting, developing a richer antique patina with every evening taper burned.',
    careNote: 'Remove cooled wax with warm water; polish only if mirror shine is preferred.',
    atelierModelId: 'vessel',
    variants: [
      { id: 'burnished-brass', label: 'Burnished Brass', swatchHex: '#B68D40', inStock: true },
      { id: 'aged-bronze', label: 'Patina Bronze', swatchHex: '#6F523B', inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: '115 mm H × 84 mm Base' },
      { label: 'Candle Socket', value: '22 mm standard taper' },
      { label: 'Mass', value: '620 g solid brass' },
    ],
  },
  {
    id: 'ftf-hom-02',
    slug: 'travertine-stoneware-duet',
    name: 'Honed Travertine Tray & Vessel Set',
    category: 'home-goods',
    categoryLabel: 'Home Goods',
    audience: 'unisex',
    audienceLabel: 'Home',
    price: 175,
    material: 'Italian Travertine & Stoneware',
    image: '/src/assets/images/home_brass_vessel_1795765563969.jpg',
    imagePosition: 'object-center',
    imageCropClass: 'scale-[1.35] origin-[78%_56%]',
    featured: true,
    shortDescription:
      'Chisel-edged unfilled travertine catchall paired with a wheel-thrown matte mineral bud vase.',
    story:
      'Designed as an everyday sanctuary for rings, court keys, and dried botanicals—bringing raw quarry texture directly onto bedside or entry consoles.',
    careNote: 'Wipe stone tray with damp cloth; sealed against light water rings.',
    atelierModelId: 'vessel',
    variants: [
      { id: 'chalk-travertine', label: 'Chalk & Limestone', swatchHex: '#E5DFD3', inStock: true },
      { id: 'warm-oat', label: 'Oat Speckle', swatchHex: '#CFC6B6', inStock: true },
    ],
    specs: [
      { label: 'Tray Footprint', value: '240 × 150 × 24 mm' },
      { label: 'Vessel Height', value: '165 mm wheel-thrown' },
      { label: 'Origin', value: 'Unfilled porous limestone' },
    ],
  },
  {
    id: 'ftf-spt-01',
    slug: 'apex-t700-carbon-paddle',
    name: 'Apex Raw T700 Carbon Pickleball Paddle',
    category: 'pickleball',
    categoryLabel: 'Pickleball',
    audience: 'unisex',
    audienceLabel: 'Court Pro',
    price: 210,
    material: 'Toray T700 Carbon & Polymer Core',
    image: '/src/assets/images/sports_pickleball_paddle_1795765564894.jpg',
    imagePosition: 'object-center',
    featured: true,
    editionNote: 'USAPA Spec',
    shortDescription:
      'Thermoformed 16 mm polypropylene honeycomb paddle wrapped in peel-ply raw T700 carbon for surgical spin.',
    story:
      'Engineered with a burnished bronze perimeter edge guard and elongated octagonal handle, translating clean kinetic energy from wrist to baseline drive.',
    careNote: 'Clean carbon face gently with a soft rubber paddle eraser.',
    atelierModelId: 'paddle',
    variants: [
      { id: '16mm-control', label: '16 mm Control · Bronze Trim', swatchHex: '#B85D19', inStock: true },
      { id: '14mm-power', label: '14 mm Power · Obsidian', swatchHex: '#232322', inStock: true },
    ],
    specs: [
      { label: 'Face Material', value: 'Raw Peel-Ply T700 Carbon Fiber' },
      { label: 'Static Weight', value: '228 g (8.05 oz)' },
      { label: 'Length / Width', value: '419 mm × 190 mm · 139 mm grip' },
    ],
  },
  {
    id: 'ftf-spt-02',
    slug: 'atelier-court-sling-bag',
    name: 'Atelier Waxed Canvas Court Sling',
    category: 'pickleball',
    categoryLabel: 'Pickleball',
    audience: 'unisex',
    audienceLabel: 'Court Carry',
    price: 145,
    material: '18oz Waxed Canvas & Ballistic Nylon',
    image: '/src/assets/images/sports_court_sling_1795765564598.jpg',
    imagePosition: 'object-left',
    featured: true,
    shortDescription:
      'Padded dual-paddle compartment sling with insulated water sleeve, fenced court hook, and weatherproof zips.',
    story:
      'Built to move effortlessly from morning coffee to three sets on the hardcourt without looking like a loud neon gym duffel.',
    careNote: 'Spot clean canvas with cold water and brush; do not machine wash.',
    variants: [
      { id: 'charcoal-wax', label: 'Charcoal Waxed Canvas', swatchHex: '#3B3D3F', inStock: true },
      { id: 'slate-tan', label: 'Slate & Saddle Pulls', swatchHex: '#635B52', inStock: true },
    ],
    specs: [
      { label: 'Capacity', value: '2 paddles + 4 balls + bottle' },
      { label: 'Hardware', value: 'Anodized fence carabiner & YKK AquaGuard' },
      { label: 'Dimensions', value: '440 × 230 × 125 mm' },
    ],
  },
  {
    id: 'ftf-spt-03',
    slug: 'perform-40-ball-grip-kit',
    name: 'Perform 40 Court Ball & Overgrip Kit',
    category: 'pickleball',
    categoryLabel: 'Pickleball',
    audience: 'unisex',
    audienceLabel: 'Equipment',
    price: 48,
    material: 'Rotomolded Polymer & Micro-Perforated PU',
    image: '/src/assets/images/sports_court_sling_1795765564598.jpg',
    imagePosition: 'object-right',
    imageCropClass: 'scale-[1.55] origin-[88%_70%]',
    featured: false,
    shortDescription:
      'Six tournament-grade 40-hole outdoor pickleballs bundled with four tacky micro-perforated overgrips.',
    story:
      'Precision-drilled 40-hole aerodynamics resist crosswinds while our high-tack dry wraps absorb court moisture across marathon matches.',
    careNote: 'Store balls away from direct summer trunk heat to maintain true bounce.',
    atelierModelId: 'paddle',
    variants: [
      { id: 'optic-chalk', label: 'Chalk & Ember Pack', swatchHex: '#E8E3D9', inStock: true },
      { id: 'high-vis-ember', label: 'Solar Ember Pack', swatchHex: '#D9651E', inStock: true },
    ],
    specs: [
      { label: 'Ball Spec', value: '74 mm diameter · 26 g · 40 holes' },
      { label: 'Overgrip Pack', value: '4 rolls · 0.65 mm thickness' },
      { label: 'Surface', value: 'Outdoor concrete & acrylic courts' },
    ],
  },
];

export const CATEGORY_INFO: Record<
  Exclude<Product['category'], never>,
  { title: string; subtitle: string; description: string }
> = {
  jewellery: {
    title: 'Jewellery',
    subtitle: 'Unisex Foundations & Women’s Sculptural Editions',
    description:
      'Hand-finished 18k gold vermeil, recycled sterling silver, and natural stones shaped for daily permanence.',
  },
  'home-goods': {
    title: 'Home Goods',
    subtitle: 'Cast Brass, Travertine & Wheel-Thrown Stoneware',
    description:
      'Tactile domestic objects cast in solid brass and carved from unfilled quarry limestone to anchor quiet rooms.',
  },
  pickleball: {
    title: 'Pickleball',
    subtitle: 'Raw Carbon Paddles & Precision Court Carry',
    description:
      'Tournament-spec Toray T700 paddles, aerodynamic 40-hole court balls, and waxed-canvas carry engineered for control.',
  },
};
