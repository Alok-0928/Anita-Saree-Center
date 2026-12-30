export const collectionSlugs = [
  'rangeen-zari',
  'shringar-stone',
  'embroidered',
  'basmati-siroski',
  'bandhani',
] as const;
export type CollectionSlug = (typeof collectionSlugs)[number];

/* `cover` is a photo inside public/Saree-Website-Images. `banner` is optional and wide. */
export const collections: { slug: CollectionSlug; name: string; intro: string; cover: string; banner?: string }[] = [
  {
    slug: 'rangeen-zari',
    name: 'Rangeen Zari',
    intro: 'Shaded georgette in warm colours, striped with zari and finished with a broad floral border.',
    cover: '03-Fabric-Closeups/02-orange-yellow-zari.jpg',
    banner: '05-Hero-Banners/01-festive-zari-collection.jpg',
  },
  {
    slug: 'shringar-stone',
    name: 'Shringar Stone',
    intro: 'Crushed chiffon in soft pastels, with a scalloped edge and one bright flower set in stones.',
    cover: '03-Fabric-Closeups/03-lavender-stone-crush.jpg',
    banner: '05-Hero-Banners/02-pastel-stonework-collection.jpg',
  },
  {
    slug: 'embroidered',
    name: 'Embroidered',
    intro: 'Light georgette with thread vines, sequin flowers and a beaded wavy border.',
    cover: '03-Fabric-Closeups/07-mint-embroidered-georgette.jpg',
    banner: '05-Hero-Banners/03-embroidered-georgette-collection.jpg',
  },
  {
    slug: 'basmati-siroski',
    name: 'Basmati Siroski',
    intro: 'Deep, single-colour georgette with neat squares of stone work and tasselled edges.',
    cover: '03-Fabric-Closeups/10-rani-siroski-jhalar.jpg',
  },
  {
    slug: 'bandhani',
    name: 'Bandhani',
    intro: 'Bandhani dots on glowing mustard, framed by a wide zari-look border.',
    cover: '03-Fabric-Closeups/11-mustard-bandhani-zari.jpg',
  },
];

export const getCollection = (slug: CollectionSlug) => collections.find((c) => c.slug === slug)!;
