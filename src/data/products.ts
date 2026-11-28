import { ClientReview, Product, ProductPricing } from '../types/store';

export const OFFICIAL_LOGO_SRC =
  '/assets/aistudio/file_00000000027481f4a8c2db5e1d4ec719_7465117d.png';

export const HERO_IMAGE_SRC =
  '/assets/aistudio/IMG-20261128-WA0015_d9b6517e.jpg';

export const BRAND_SHOWCASE_IMAGE_SRC =
  '/assets/aistudio/IMG-20261128-WA0016_61895ce1.jpg';

export const BUSINESS_PROFILE_SCREENSHOT_SRC =
  '/assets/aistudio/Screenshot_2026-11-28-12-28-23-991_com.whatsapp_86397f1e.jpg';

export const BRAND_CONTACT = {
  brandName: 'BELLA FOOTWEARS',
  whatsappProfileName: 'Bella Foot',
  handlerName: 'Anna',
  slogan: 'BESPOKE.',
  bagTagline: 'Let your feet convey the message your mouth cannot utter',
  phoneDisplay: '+234 805 416 9290',
  whatsappDigits: '2348054169290',
  whatsappBaseUrl: 'https://wa.me/2348054169290',
  email: 'bellablessing204@gmail.com',
  location: 'Ebonyi State, Nigeria',
  hours: 'Open 24 hours',
  facebookPageName: 'Bella footwear',
  instagramMention: 'Bella shoes on Instagram',
};

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'review-wa-1',
    sourceLabel: 'WhatsApp Client Feedback',
    timestamp: '8:31 AM',
    messages: ['In love with it mi best happiness'],
    screenshotUrl: '/assets/aistudio/IMG-20261128-WA0019_a5378047.jpg',
    screenshotAlt: 'WhatsApp client message reading: In love with it mi best happiness',
  },
  {
    id: 'review-wa-2',
    sourceLabel: 'WhatsApp Client Feedback',
    timestamp: '8:35 PM – 8:36 PM',
    messages: [
      'I must b honest here ur job is sometin else n u have packaging too',
      'Am goin to work wit u I will make pple love to meet u',
      'I will make DM get jealous',
      'U will b coming to my shop ooo',
    ],
    screenshotUrl: '/assets/aistudio/IMG-20261128-WA0020_96f08217.jpg',
    screenshotAlt:
      'WhatsApp client messages praising craftsmanship and packaging of Bella Bespoke footwear',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'bf-caged-black-sandal',
    slug: 'ebony-pebbled-caged-sandal',
    name: 'Pebbled Black Caged Fisherman Sandal',
    gender: 'men',
    silhouette: 'sandals',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: true,
    supportsBespoke: true,
    leatherFinish: 'Black Pebbled Grain Leather & Silver Buckle',
    leatherOptions: ['Black Pebbled Leather'],
    liningDetail: 'Smooth black leather interior lining',
    soleConstruction: 'Hand-lasted black lugged outsole',
    availableSizes: [40, 41, 42, 43, 44, 45, 46],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0015_d9b6517e.jpg',
    description:
      'Handcrafted woven caged sandal in black pebbled leather with an adjustable ankle strap and silver-tone buckle.',
    craftNotes: [
      'Hand-lasted woven leather upper',
      'Adjustable silver-tone ankle buckle',
      'Available ready-made or custom-fit to your foot measurements',
    ],
  },
  {
    id: 'bf-striped-cross-palm',
    slug: 'brown-striped-cross-slide',
    name: 'Brown & Cream Striped Cross-Strap Slide',
    gender: 'men',
    categoryNeedsReview: true,
    silhouette: 'slides',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: true,
    supportsBespoke: true,
    leatherFinish: 'Dark Brown Leather & Striped Webbing',
    leatherOptions: ['Dark Brown & Cream Stripe'],
    liningDetail: 'Tan cushioned footbed',
    soleConstruction: 'Slim dark flat sole',
    availableSizes: [39, 40, 41, 42, 43, 44, 45],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0017_a8de7983.jpg',
    description:
      'Cross-strap palm slide pairing dark brown leather with cream-and-espresso striped webbing over a warm tan cushioned footbed.',
    craftNotes: [
      'Cross-strap upper with striped centre weave',
      'Cushioned tan footbed for daily comfort',
      'Ready-made and bespoke sizing available',
    ],
  },
  {
    id: 'bf-black-cross-slide',
    slug: 'noir-smooth-cross-slide',
    name: 'Black Leather Criss-Cross Palm Slide',
    gender: 'men',
    categoryNeedsReview: true,
    silhouette: 'slides',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Smooth Matte Black Leather',
    leatherOptions: ['Smooth Black Leather'],
    liningDetail: 'Contoured black leather footbed with raised rim',
    soleConstruction: 'Stitched black platform sole',
    availableSizes: [40, 41, 42, 43, 44, 45, 46],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0005_56fac185.jpg',
    description:
      'Clean all-black smooth leather criss-cross slides set on a raised-rim contoured footbed for structured everyday wear.',
    craftNotes: [
      'Wide smooth black cross straps',
      'Raised protective footbed edge',
      'Custom width adjustments supported via bespoke order',
    ],
  },
  {
    id: 'bf-cognac-suede-wrap',
    slug: 'cognac-suede-cork-slide',
    name: 'Cognac Suede Wide-Band Cork Slide',
    gender: 'men',
    categoryNeedsReview: true,
    silhouette: 'slides',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: true,
    supportsBespoke: true,
    leatherFinish: 'Warm Cognac Suede',
    leatherOptions: ['Warm Cognac Suede'],
    liningDetail: 'Suede-lined contoured cork footbed',
    soleConstruction: 'Cork midsole with black lug outsole',
    availableSizes: [40, 41, 42, 43, 44, 45, 46],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0008_86f556c4.jpg',
    description:
      'Single wide-band suede wrap slide crafted over a supportive cork midsole and rugged black outsole.',
    craftNotes: [
      'Supple cognac suede wrap upper',
      'Contoured cork-bed arch support',
      'Available in ready-made sizes or bespoke fit',
    ],
  },
  {
    id: 'bf-espresso-buckle-palm',
    slug: 'espresso-cream-buckled-palm',
    name: 'Espresso Buckled Thong Palm Slipper',
    gender: 'men',
    categoryNeedsReview: true,
    silhouette: 'palm-slippers',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Dark Espresso Leather & Cream Footbed',
    leatherOptions: ['Espresso & Cream'],
    liningDetail: 'Soft cream contoured footbed',
    soleConstruction: 'Black cushioned platform sole',
    availableSizes: [39, 40, 41, 42, 43, 44, 45],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0007_6da1ea7c.jpg',
    description:
      'Dark espresso leather thong strap with a dark gunmetal buckle paired against a light cream contoured footbed.',
    craftNotes: [
      'Adjustable dark metal buckle',
      'Two-tone espresso and cream finish',
      'Ready-made and bespoke options available',
    ],
  },
  {
    id: 'bf-black-buckle-sandal',
    slug: 'black-closed-toe-buckle-sandal',
    name: 'Black Leather Back-Strap Sandal',
    gender: 'men',
    silhouette: 'sandals',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Smooth Black Leather & Gold-Tone Buckle',
    leatherOptions: ['Smooth Black Leather'],
    liningDetail: 'Smooth black leather insole',
    soleConstruction: 'Flat black leather-look sole',
    availableSizes: [40, 41, 42, 43, 44, 45, 46],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0009_63127c1e.jpg',
    description:
      'Structured black leather sandal featuring broad forefoot bands, closed vamp tongue, and an adjustable gold-tone heel buckle.',
    craftNotes: [
      'Secure heel strap with gold-tone buckle',
      'Clean matte black leather construction',
      'Available in ready-made and bespoke fits',
    ],
  },
  {
    id: 'bf-oxblood-knotted-palm',
    slug: 'oxblood-knotted-thong-palm',
    name: 'Oxblood Knotted Leather Palm Slipper',
    gender: 'men',
    categoryNeedsReview: true,
    silhouette: 'palm-slippers',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Deep Oxblood Smooth Leather',
    leatherOptions: ['Deep Oxblood Leather'],
    liningDetail: 'Matching oxblood padded footbed',
    soleConstruction: 'Black layered sole',
    availableSizes: [39, 40, 41, 42, 43, 44, 45],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0014_444a9396.jpg',
    description:
      'Monochrome deep oxblood leather palm slipper detailed with a hand-tied leather knot along the strap and toe post.',
    craftNotes: [
      'Hand-knotted leather strap accents',
      'Tonal oxblood footbed and upper',
      'Ready-made and bespoke sizing supported',
    ],
  },
  {
    id: 'bf-amber-pleated-palm',
    slug: 'amber-pleated-knotted-palm',
    name: 'Amber Tan Pleated Palm Slipper',
    gender: 'men',
    categoryNeedsReview: true,
    silhouette: 'palm-slippers',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Warm Amber Tan Leather',
    leatherOptions: ['Amber Tan Leather'],
    liningDetail: 'Smooth black cushioned insole',
    soleConstruction: 'Elevated black platform sole',
    availableSizes: [39, 40, 41, 42, 43, 44, 45],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0011_11f55d7e.jpg',
    description:
      'Warm amber-tan pleated leather thong upper with twin knotted accents contrasted cleanly against a matte black footbed.',
    craftNotes: [
      'Pleated tan leather strap detailing',
      'Supportive black platform base',
      'Available ready-made or custom-lasted',
    ],
  },
  {
    id: 'bf-quilted-dual-slide',
    slug: 'quilted-gold-emblem-slides',
    name: 'Quilted Leather Gold-Clasp Slide',
    gender: 'women',
    silhouette: 'slides',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: true,
    supportsBespoke: true,
    leatherFinish: 'Quilted Black or Cognac Brown Leather',
    leatherOptions: ['Quilted Black', 'Quilted Cognac Brown'],
    liningDetail: 'Matched leather footbed',
    soleConstruction: 'Low flat sole',
    availableSizes: [36, 37, 38, 39, 40, 41, 42],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0016_61895ce1.jpg',
    description:
      'Diamond-quilted leather slip-on slides accented with gold-tone interlocking clasp hardware, shown in classic black and cognac brown.',
    craftNotes: [
      'Diamond-quilted padded leather strap',
      'Polished gold-tone emblem hardware',
      'Choose Black or Cognac finish',
    ],
  },
  {
    id: 'bf-quilted-black-thong',
    slug: 'quilted-black-platform-thong',
    name: 'Quilted Black Platform Thong Slide',
    gender: 'women',
    silhouette: 'palm-slippers',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: true,
    supportsBespoke: true,
    leatherFinish: 'Glossy Quilted Black Leather',
    leatherOptions: ['Glossy Quilted Black'],
    liningDetail: 'Cushioned matte black footbed',
    soleConstruction: 'Chunky matte black platform sole',
    availableSizes: [36, 37, 38, 39, 40, 41, 42],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0013_a444761d.jpg',
    description:
      'Elevated platform thong slide crafted with a diamond-quilted black strap and contoured matte black footbed.',
    craftNotes: [
      'Diamond-stitched glossy black strap',
      'Elevated cushioned platform base',
      'Ready-made and bespoke sizing available',
    ],
  },
  {
    id: 'bf-pink-buckled-sandal',
    slug: 'magenta-pink-buckled-sandal',
    name: 'Pink Buckled Leather Thong Sandal',
    gender: 'women',
    silhouette: 'palm-slippers',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Vibrant Pink Leather & Blush Footbed',
    leatherOptions: ['Vibrant Pink & Blush'],
    liningDetail: 'Soft blush contoured footbed',
    soleConstruction: 'Black flat outsole',
    availableSizes: [36, 37, 38, 39, 40, 41, 42],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0012_8201421e.jpg',
    description:
      'Bright pink leather buckled thong sandal resting on a soft blush contoured footbed with silver-tone buckle adjustment.',
    craftNotes: [
      'Adjustable silver-tone strap buckle',
      'Soft contoured blush footbed',
      'Available in ready-made or custom fit',
    ],
  },
  {
    id: 'bf-yellow-cork-sandal',
    slug: 'sun-yellow-cork-buckled-sandal',
    name: 'Yellow Cork-Bed Buckled Sandal',
    gender: 'women',
    silhouette: 'palm-slippers',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Vibrant Yellow Leather & Gold-Tone Buckle',
    leatherOptions: ['Vibrant Yellow & Cork'],
    liningDetail: 'Tan suede-lined cork footbed',
    soleConstruction: 'Natural cork midsole with black outsole',
    availableSizes: [36, 37, 38, 39, 40, 41, 42],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0006_6fcc7ac6.jpg',
    description:
      'Sun-yellow leather buckled thong sandal set on a suede-lined cork footbed with gold-tone hardware.',
    craftNotes: [
      'Gold-tone adjustable buckle strap',
      'Anatomical cork & suede footbed',
      'Ready-made and bespoke fit options',
    ],
  },
  {
    id: 'bf-tan-embossed-slide',
    slug: 'camel-embossed-criss-cross-slide',
    name: 'Camel Embossed Criss-Cross Slide',
    gender: 'women',
    silhouette: 'slides',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: false,
    supportsBespoke: true,
    leatherFinish: 'Warm Camel Embossed Leather',
    leatherOptions: ['Camel Embossed Leather'],
    liningDetail: 'Cream cushioned footbed',
    soleConstruction: 'Black chunky platform outsole',
    availableSizes: [36, 37, 38, 39, 40, 41, 42],
    imageUrl: '/assets/aistudio/IMG-20261128-WA0010_823de3a0.jpg',
    description:
      'Tonal embossed camel leather criss-cross straps paired with a cushioned cream footbed and dark platform sole.',
    craftNotes: [
      'Textured tonal embossed leather straps',
      'Cushioned cream platform footbed',
      'Available in ready-made and bespoke fits',
    ],
  },
  {
    id: 'bf-black-suede-emblem-slide',
    slug: 'black-suede-gold-emblem-slide',
    name: 'Black Suede Gold-Emblem Cross Slide',
    gender: 'women',
    silhouette: 'slides',
    pricing: {
      readyMadeRegularNGN: null,
      readyMadeDiscountNGN: null,
      bespokeRegularNGN: null,
      bespokeDiscountNGN: null,
    },
    isNewArrival: true,
    supportsBespoke: true,
    leatherFinish: 'Black Suede & Gold-Tone Emblem',
    leatherOptions: ['Black Suede & White Footbed'],
    liningDetail: 'Crisp white contoured footbed',
    soleConstruction: 'Black platform outsole',
    availableSizes: [36, 37, 38, 39, 40, 41, 42],
    imageUrl: '/assets/aistudio/IMG-20261018-WA0059_45f7828a.jpg',
    description:
      'Black velvet-suede criss-cross platform slides highlighted with a gold-tone geometric emblem over a crisp white footbed.',
    craftNotes: [
      'Soft black suede cross straps',
      'Polished gold-tone front hardware',
      'Available ready-made or bespoke-sized',
    ],
  },
];

export function formatNGN(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function resolveModePricing(
  pricing: ProductPricing,
  mode: 'ready-made' | 'bespoke'
): {
  activePrice: number | null;
  regularPrice: number | null;
  hasDiscount: boolean;
  savingsAmount: number;
} {
  const regular =
    mode === 'bespoke' ? pricing.bespokeRegularNGN : pricing.readyMadeRegularNGN;
  const discounted =
    mode === 'bespoke' ? pricing.bespokeDiscountNGN : pricing.readyMadeDiscountNGN;

  const hasValidDiscount =
    regular !== null &&
    regular > 0 &&
    discounted !== null &&
    discounted > 0 &&
    discounted < regular;

  if (hasValidDiscount) {
    return {
      activePrice: discounted,
      regularPrice: regular,
      hasDiscount: true,
      savingsAmount: regular! - discounted!,
    };
  }

  return {
    activePrice: regular !== null && regular > 0 ? regular : null,
    regularPrice: regular !== null && regular > 0 ? regular : null,
    hasDiscount: false,
    savingsAmount: 0,
  };
}

export function getDisplayPricingSummary(pricing: ProductPricing) {
  const rm = resolveModePricing(pricing, 'ready-made');
  const bs = resolveModePricing(pricing, 'bespoke');

  if (rm.activePrice !== null) {
    return { ...rm, primaryMode: 'ready-made' as const };
  }
  if (bs.activePrice !== null) {
    return { ...bs, primaryMode: 'bespoke' as const };
  }
  return { ...rm, primaryMode: 'ready-made' as const };
}

export function hasAnyDiscount(pricing: ProductPricing): boolean {
  return (
    resolveModePricing(pricing, 'ready-made').hasDiscount ||
    resolveModePricing(pricing, 'bespoke').hasDiscount
  );
}

export function formatSilhouetteLabel(
  silhouette: Product['silhouette'],
  plural = false
): string {
  switch (silhouette) {
    case 'palm-slippers':
      return plural ? 'Palm Slippers' : 'Palm Slipper';
    case 'slides':
      return plural ? 'Slides' : 'Slide';
    case 'sandals':
      return plural ? 'Sandals' : 'Sandal';
    case 'loafers':
      return plural ? 'Loafers' : 'Loafer';
    case 'oxfords':
      return plural ? 'Oxfords' : 'Oxford';
  }
}
