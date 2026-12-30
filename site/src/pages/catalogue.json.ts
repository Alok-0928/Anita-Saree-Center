/* The product list the browser uses for the bag, search, quick view and recently viewed. */
import type { APIRoute } from 'astro';
import { getCollection } from '../data/collections';
import type { CatalogueItem } from '../lib/cart';
import { optimised } from '../lib/images';
import { allSarees, altText, views } from '../lib/sarees';
import { searchText } from '../lib/search';

export const GET: APIRoute = async () => {
  const list: CatalogueItem[] = await Promise.all(
    (await allSarees()).map(async (s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      collection: getCollection(s.collection).name,
      colour: s.colour,
      description: s.description,
      search: searchText(s),
      price: s.price,
      mrp: s.mrp,
      stock: s.stock,
      images: await Promise.all(views.map(async (view) => ({ src: await optimised(s.images[view], 480), alt: altText(s, view) }))),
    })),
  );
  return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } });
};
