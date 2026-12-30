import { careFor, type Saree } from '../data/sarees';
import { store } from '../data/store';

// Sample details throughout. Update src/data/store.ts before launch.
export const clothingStore = (site: URL) => ({
  '@context': 'https://schema.org',
  '@type': 'ClothingStore',
  name: store.name,
  description: 'Sample listing for a demo website. Handpicked sarees, bridal room and blouse stitching.',
  url: site.href,
  image: new URL('/og.png', site).href,
  telephone: store.phone,
  email: store.email,
  address: { '@type': 'PostalAddress', streetAddress: store.address, addressCountry: 'IN' },
  openingHours: 'Mo-Su 10:30-21:00',
  currenciesAccepted: 'INR',
});

export const product = (saree: Saree, site: URL, image: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: saree.name,
  description: saree.description,
  sku: saree.slug,
  category: `${saree.fabric} saree`,
  color: saree.colour,
  material: saree.fabric,
  image: new URL(image, site).href,
  additionalProperty: { '@type': 'PropertyValue', name: 'Care', value: careFor(saree) },
  offers: {
    '@type': 'Offer',
    price: saree.price,
    priceCurrency: 'INR',
    url: new URL(`/saree/${saree.slug}`, site).href,
    seller: { '@type': 'Organization', name: store.name },
  },
});
