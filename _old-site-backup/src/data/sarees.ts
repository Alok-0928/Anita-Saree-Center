// Single source of truth for the catalogue. All sarees and prices are samples.

export const COLOURS = {
  Pink: "#d64a7f",
  Blue: "#1d4f8a",
  Ivory: "#efe3c8",
  Yellow: "#e0b324",
  Red: "#b3141c",
  Green: "#2f7a55",
  Purple: "#9b86c4",
  Maroon: "#6e1423",
  Black: "#1d1715",
  Gold: "#cfae63",
} as const;

export const OCCASIONS = ["Wedding", "Festive", "Party", "Office", "Daily"] as const;

export type Colour = keyof typeof COLOURS;
export type Occasion = (typeof OCCASIONS)[number];
export type Motif =
  | "butta"
  | "temple"
  | "dot"
  | "peacock"
  | "bandhani"
  | "floral"
  | "check"
  | "sequin"
  | "patola"
  | "stripe"
  | "kantha";

/** Colours and motif for the drawn fallback used when a photo is missing. */
export interface SareeArt {
  base: string;
  border: string;
  motif: Motif;
}

export interface Saree {
  slug: string;
  name: string;
  fabric: string;
  occasions: Occasion[];
  colour: Colour;
  price: number;
  mrp: number;
  popularity: number;
  isNew: boolean;
  technique: string;
  region: string;
  description: string;
  art: SareeArt;
}

export const sarees: Saree[] = [
  {
    slug: "rani-banarasi",
    name: "Rani Pink Katan Silk Banarasi",
    fabric: "Banarasi",
    occasions: ["Wedding", "Festive"],
    colour: "Pink",
    price: 12499,
    mrp: 14999,
    popularity: 96,
    isNew: true,
    technique: "Handloom",
    region: "Varanasi",
    description: "Pure katan silk woven in Varanasi with real zari buttis across the body and a heavy floral pallu.",
    art: { base: "#c2185b", border: "#c9a24b", motif: "butta" },
  },
  {
    slug: "peacock-kanjivaram",
    name: "Peacock Blue Kanjivaram with Temple Border",
    fabric: "Kanjivaram",
    occasions: ["Wedding"],
    colour: "Blue",
    price: 21999,
    mrp: 24999,
    popularity: 99,
    isNew: false,
    technique: "Handloom",
    region: "Kanchipuram",
    description: "Heavy mulberry silk with a contrast mustard korvai temple border and checked pallu.",
    art: { base: "#0f5e7a", border: "#d4a43a", motif: "temple" },
  },
  {
    slug: "ivory-chanderi",
    name: "Ivory Chanderi with Gold Butti",
    fabric: "Chanderi",
    occasions: ["Festive", "Office"],
    colour: "Ivory",
    price: 4299,
    mrp: 4999,
    popularity: 88,
    isNew: true,
    technique: "Handloom",
    region: "Madhya Pradesh",
    description: "Featherlight silk-cotton Chanderi with tiny gold buttis — elegant for pujas and day functions.",
    art: { base: "#efe3c8", border: "#c9a24b", motif: "dot" },
  },
  {
    slug: "mustard-paithani",
    name: "Mustard Paithani with Peacock Pallu",
    fabric: "Paithani",
    occasions: ["Wedding", "Festive"],
    colour: "Yellow",
    price: 18499,
    mrp: 19999,
    popularity: 93,
    isNew: false,
    technique: "Handloom",
    region: "Yeola, Maharashtra",
    description: "Silk Paithani with a magenta border and the classic peacock-and-lotus pallu.",
    art: { base: "#d49a14", border: "#7a1f5c", motif: "peacock" },
  },
  {
    slug: "red-bandhani",
    name: "Red Gajji Silk Bandhani",
    fabric: "Bandhani",
    occasions: ["Wedding", "Festive"],
    colour: "Red",
    price: 7999,
    mrp: 8999,
    popularity: 90,
    isNew: true,
    technique: "Hand-tied",
    region: "Kutch",
    description: "Hand-tied dots on lustrous gajji silk with a zari border — the Gujarati bridal favourite.",
    art: { base: "#b3141c", border: "#e3b547", motif: "bandhani" },
  },
  {
    slug: "green-organza",
    name: "Bottle Green Floral Organza",
    fabric: "Organza",
    occasions: ["Party", "Festive"],
    colour: "Green",
    price: 3499,
    mrp: 3999,
    popularity: 85,
    isNew: true,
    technique: "Powerloom",
    region: "Surat",
    description: "Sheer organza with hand-painted florals and a scalloped embroidered border.",
    art: { base: "#1e5b3f", border: "#e7c98a", motif: "floral" },
  },
  {
    slug: "navy-kota",
    name: "Navy Kota Doria Cotton",
    fabric: "Cotton",
    occasions: ["Office", "Daily"],
    colour: "Blue",
    price: 1899,
    mrp: 2199,
    popularity: 80,
    isNew: false,
    technique: "Handloom",
    region: "Kota, Rajasthan",
    description: "Airy Kota Doria with its signature square checks. Breathable for long workdays.",
    art: { base: "#1d2b5c", border: "#d9c38b", motif: "check" },
  },
  {
    slug: "lavender-georgette",
    name: "Lavender Sequin Georgette",
    fabric: "Georgette",
    occasions: ["Party"],
    colour: "Purple",
    price: 3299,
    mrp: 3799,
    popularity: 87,
    isNew: true,
    technique: "Powerloom",
    region: "Surat",
    description: "Flowing georgette with scattered sequins and a shimmer border — made for sangeet nights.",
    art: { base: "#9b86c4", border: "#e8e0f0", motif: "sequin" },
  },
  {
    slug: "maroon-patola",
    name: "Maroon Rajkot Patola Silk",
    fabric: "Patola",
    occasions: ["Wedding", "Festive"],
    colour: "Maroon",
    price: 15999,
    mrp: 17499,
    popularity: 89,
    isNew: false,
    technique: "Handloom",
    region: "Rajkot",
    description: "Single ikat Rajkot patola with geometric elephant and parrot motifs.",
    art: { base: "#6e1423", border: "#e0b44e", motif: "patola" },
  },
  {
    slug: "mint-linen",
    name: "Mint Handloom Linen",
    fabric: "Linen",
    occasions: ["Office", "Daily"],
    colour: "Green",
    price: 2799,
    mrp: 3199,
    popularity: 82,
    isNew: true,
    technique: "Handloom",
    region: "Bhagalpur",
    description: "Soft handloom linen with silver tissue stripes on the pallu. Gets softer with every wash.",
    art: { base: "#a9d3c0", border: "#d4c8a8", motif: "stripe" },
  },
  {
    slug: "black-tussar",
    name: "Black Tussar with Kantha",
    fabric: "Tussar",
    occasions: ["Party", "Office"],
    colour: "Black",
    price: 6499,
    mrp: 7499,
    popularity: 84,
    isNew: false,
    technique: "Handloom",
    region: "Bhagalpur",
    description: "Textured tussar silk with hand kantha embroidery along the border.",
    art: { base: "#1d1715", border: "#c9a24b", motif: "kantha" },
  },
  {
    slug: "lemon-mul",
    name: "Lemon Mul Cotton Daily Wear",
    fabric: "Cotton",
    occasions: ["Daily"],
    colour: "Yellow",
    price: 1499,
    mrp: 1699,
    popularity: 78,
    isNew: false,
    technique: "Handloom",
    region: "Bengal",
    description: "Super-soft mul cotton with a thin green border. Your easiest everyday drape.",
    art: { base: "#f1dd6b", border: "#7c9a3a", motif: "stripe" },
  },
  {
    slug: "coral-tant",
    name: "Coral Bengal Tant",
    fabric: "Cotton",
    occasions: ["Daily", "Festive"],
    colour: "Pink",
    price: 1799,
    mrp: 1999,
    popularity: 81,
    isNew: true,
    technique: "Handloom",
    region: "Shantipur",
    description: "Crisp tant cotton from Shantipur with woven motifs on a contrast border.",
    art: { base: "#ef7a5f", border: "#2b1a16", motif: "dot" },
  },
  {
    slug: "gold-tissue",
    name: "Gold Tissue Banarasi",
    fabric: "Banarasi",
    occasions: ["Wedding", "Party"],
    colour: "Gold",
    price: 13999,
    mrp: 15499,
    popularity: 91,
    isNew: false,
    technique: "Handloom",
    region: "Varanasi",
    description: "Shimmering tissue Banarasi with a maroon border — reception-ready.",
    art: { base: "#cfae63", border: "#8a1a2b", motif: "butta" },
  },
  {
    slug: "onion-chiffon",
    name: "Onion Pink Printed Chiffon",
    fabric: "Chiffon",
    occasions: ["Party", "Daily"],
    colour: "Pink",
    price: 2199,
    mrp: 2499,
    popularity: 83,
    isNew: true,
    technique: "Powerloom",
    region: "Surat",
    description: "Light chiffon with a soft floral print and lace border. Easy to drape, easy to carry.",
    art: { base: "#e7b6b8", border: "#fff4ee", motif: "floral" },
  },
  {
    slug: "wine-kanjivaram",
    name: "Wine Kanjivaram with Gold Zari",
    fabric: "Kanjivaram",
    occasions: ["Wedding", "Festive"],
    colour: "Maroon",
    price: 19499,
    mrp: 21999,
    popularity: 95,
    isNew: false,
    technique: "Handloom",
    region: "Kanchipuram",
    description: "Deep wine silk with an all-over gold zari jaal and a rich temple pallu.",
    art: { base: "#5b0f22", border: "#d4a43a", motif: "temple" },
  },
];

export const FABRICS = [...new Set(sarees.map((s) => s.fabric))];

export function getSaree(slug: string): Saree {
  const saree = sarees.find((s) => s.slug === slug);
  if (!saree) throw new Error(`Unknown saree: ${slug}`);
  return saree;
}

export type PhotoView = 'front-drape' | 'pallu' | 'border-closeup' | 'worn';

/** Photo file name without extension, e.g. rani-banarasi-front-drape. Looked up in ../assets/images. */
export const photoName = (saree: Saree, view: PhotoView) => `${saree.slug}-${view}`;

export const careFor = (saree: Saree) =>
  /Cotton|Linen/.test(saree.fabric)
    ? 'Gentle hand wash in cold water, separately for the first wash. Dry in shade.'
    : 'Dry clean only. Store wrapped in muslin and refold every few months to protect the zari.';

/** Sarees that share a fabric come first, then those that share an occasion. */
export function relatedTo(saree: Saree): Saree[] {
  const others = sarees.filter((s) => s.slug !== saree.slug);
  const sharesOccasion = (s: Saree) => s.occasions.some((o) => saree.occasions.includes(o));
  return [
    ...others.filter((s) => s.fabric === saree.fabric),
    ...others.filter((s) => s.fabric !== saree.fabric && sharesOccasion(s)),
  ];
}
