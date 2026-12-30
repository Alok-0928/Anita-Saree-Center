import { addons, getAddon, type AddonId } from '../data/addons';
import { getSaree, sarees } from '../data/sarees';
import { store as shop } from '../data/store';

export interface Line {
  slug: string;
  addons: AddonId[];
  quantity: number;
}

const BAG = 'asc-bag';
const WISHLIST = 'asc-wishlist';
const slugs = new Set(sarees.map((s) => s.slug));

export const clampQuantity = (n: number) =>
  Math.min(shop.maxQuantity, Math.max(1, Math.round(Number(n)) || 1));

/** Add-ons in catalogue order, so the same choices always make the same line. */
const cleanAddons = (ids: unknown): AddonId[] =>
  Array.isArray(ids) ? addons.map((a) => a.id).filter((id) => ids.includes(id)) : [];

export const lineKey = (line: Pick<Line, 'slug' | 'addons'>) => [line.slug, ...line.addons].join('|');

function read(key: string): unknown[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

const loadBag = (): Line[] =>
  read(BAG)
    .filter((l): l is Line => slugs.has((l as Line)?.slug))
    .map((l) => ({ slug: l.slug, addons: cleanAddons(l.addons), quantity: clampQuantity(l.quantity) }));
const loadWishlist = () => read(WISHLIST).filter((s): s is string => slugs.has(s as string));

let bag = loadBag();
let wishlist = loadWishlist();

const announce = () => document.dispatchEvent(new CustomEvent('store:change'));

function save() {
  try {
    localStorage.setItem(BAG, JSON.stringify(bag));
    localStorage.setItem(WISHLIST, JSON.stringify(wishlist));
  } catch {
    // Storage can be blocked or full. The bag still works until the tab closes.
  }
  announce();
}

// Keep other open tabs in step.
addEventListener('storage', () => {
  bag = loadBag();
  wishlist = loadWishlist();
  announce();
});

export const getBag = (): readonly Line[] => bag;
export const getWishlist = (): readonly string[] => wishlist;
export const isSaved = (slug: string) => wishlist.includes(slug);

export function addToBag(slug: string, quantity = 1, chosen: AddonId[] = []) {
  const line: Line = { slug, addons: cleanAddons(chosen), quantity: clampQuantity(quantity) };
  const same = bag.find((l) => lineKey(l) === lineKey(line));
  if (same) same.quantity = clampQuantity(same.quantity + line.quantity);
  else bag.push(line);
  save();
}

export function setQuantity(key: string, quantity: number) {
  const line = bag.find((l) => lineKey(l) === key);
  if (!line) return;
  line.quantity = clampQuantity(quantity);
  save();
}

export function removeLine(key: string) {
  bag = bag.filter((l) => lineKey(l) !== key);
  save();
}

export function toggleSaved(slug: string) {
  wishlist = isSaved(slug) ? wishlist.filter((s) => s !== slug) : [...wishlist, slug];
  save();
}

export const unitPrice = (slug: string, chosen: readonly AddonId[]) =>
  chosen.reduce((sum, id) => sum + getAddon(id).price, getSaree(slug).price);

export function bagTotals() {
  const count = bag.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = bag.reduce((sum, l) => sum + unitPrice(l.slug, l.addons) * l.quantity, 0);
  const shipping = count === 0 || subtotal >= shop.freeShippingFrom ? 0 : shop.shippingFee;
  return { count, subtotal, shipping, total: subtotal + shipping };
}
