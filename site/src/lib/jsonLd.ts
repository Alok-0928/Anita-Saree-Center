import { isPlaceholder, store } from '../config/store';
import type { Saree } from './sarees';

const social = Object.values(store.social).filter(Boolean);

/** Placeholder details are left out, so search engines never see them. */
export const storeSchema = (site: URL, image: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ClothingStore',
  '@id': new URL('/#store', site).href,
  name: store.name,
  url: site.href,
  image: new URL(image, site).href,
  currenciesAccepted: 'INR',
  ...(!isPlaceholder(store.phone) && { telephone: store.phone }),
  ...(!isPlaceholder(store.email) && { email: store.email }),
  ...(!isPlaceholder(store.address) && {
    address: { '@type': 'PostalAddress', streetAddress: store.address, addressCountry: 'IN' },
  }),
  ...(social.length && { sameAs: social }),
});

export const productSchema = (saree: Saree, site: URL, images: string[]) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: saree.name,
  description: saree.description,
  sku: `ASC-${saree.id}`,
  color: saree.colour,
  material: saree.fabric,
  image: images.map((src) => new URL(src, site).href),
  offers: {
    '@type': 'Offer',
    price: saree.price,
    priceCurrency: 'INR',
    availability: `https://schema.org/${saree.stock > 0 ? 'InStock' : 'OutOfStock'}`,
    itemCondition: 'https://schema.org/NewCondition',
    url: new URL(`/sarees/${saree.slug}`, site).href,
    seller: { '@id': new URL('/#store', site).href },
  },
});

export interface Crumb {
  name: string;
  href: string;
}

export const breadcrumbSchema = (crumbs: Crumb[], site: URL) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(({ name, href }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: new URL(href, site).href,
  })),
});

export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
