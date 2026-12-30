import { getCollection as getEntries, type CollectionEntry } from 'astro:content';

export type Saree = CollectionEntry<'sarees'>['data'];
export type View = keyof Saree['images'];

export const viewNames: Record<View, string> = {
  product: 'folded view',
  model: 'model view',
  closeup: 'close-up of the border and work',
  angle: 'second folded view',
};
export const views = Object.keys(viewNames) as View[];

export const altText = (saree: Saree, view: View) => `${saree.name} – ${viewNames[view]}`;

/** Every saree, bestsellers first, then newest. This is the "Featured" order. */
export async function allSarees(): Promise<Saree[]> {
  const list = (await getEntries('sarees')).map((entry) => entry.data);
  return list.sort(
    (a, b) =>
      Number(b.stock > 0) - Number(a.stock > 0) ||
      Number(b.isBestseller) - Number(a.isBestseller) ||
      b.addedOn.getTime() - a.addedOn.getTime() ||
      a.id.localeCompare(b.id),
  );
}

export const newest = (list: Saree[]) =>
  list.filter((s) => s.isNew).sort((a, b) => b.addedOn.getTime() - a.addedOn.getTime());

/** Same collection first, then sarees that share the most occasions. */
export function related(saree: Saree, list: Saree[], count = 4) {
  const score = (other: Saree) =>
    (other.collection === saree.collection ? 10 : 0) +
    other.occasions.filter((o) => saree.occasions.includes(o)).length;
  return list
    .filter((other) => other.id !== saree.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}
