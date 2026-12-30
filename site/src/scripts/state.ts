/* Bag, wishlist and recently viewed. Saved only in this browser (localStorage). */
import { addons, store } from '../config/store';
import { getTotals, lineKey, stockLimit, toLines, type CartItem, type CatalogueItem } from '../lib/cart';

const keys = { cart: 'asc-bag', wish: 'asc-wishlist', recent: 'asc-recent', coupon: 'asc-coupon' };

const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private mode or full storage: the page still works, it just will not remember. */
  }
};
const strings = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

function readCart(): CartItem[] {
  const saved = read(keys.cart);
  if (!Array.isArray(saved)) return [];
  return saved.flatMap((raw) => {
    if (typeof raw?.id !== 'string' || !Number.isInteger(raw.qty) || raw.qty < 1) return [];
    const item: CartItem = {
      id: raw.id,
      qty: Math.min(raw.qty, store.maxPerSaree),
      addons: strings(raw.addons).filter((id) => addons.some((a) => a.id === id)),
    };
    if (typeof raw.blouseSize === 'string') item.blouseSize = raw.blouseSize;
    if (typeof raw.blouseNote === 'string') item.blouseNote = raw.blouseNote.slice(0, 200);
    return [item];
  });
}

let cart = readCart();
let wish = strings(read(keys.wish));
let couponCode = strings([read(keys.coupon)])[0] ?? '';

const changed = () => document.dispatchEvent(new CustomEvent('shop:change'));

// Keep other open tabs in step.
addEventListener('storage', () => {
  cart = readCart();
  wish = strings(read(keys.wish));
  couponCode = strings([read(keys.coupon)])[0] ?? '';
  changed();
});

let catalogue: Promise<Map<string, CatalogueItem>> | undefined;
export const loadCatalogue = () =>
  (catalogue ??= fetch('/catalogue.json')
    .then((r) => {
      if (!r.ok) throw new Error(`Catalogue request failed: ${r.status}`);
      return r.json() as Promise<CatalogueItem[]>;
    })
    .then((list) => new Map(list.map((s) => [s.id, s])))
    .catch((error) => {
      catalogue = undefined; // allow another try
      throw error;
    }));

/* ---------- bag ---------- */
export const cartCount = () => cart.reduce((sum, i) => sum + i.qty, 0);
export const cartItems = () => cart;
export const savedCoupon = () => couponCode;

export async function cartView() {
  const lines = toLines(cart, await loadCatalogue());
  return { lines, totals: getTotals(lines, couponCode) };
}

function saveCart(next: CartItem[]) {
  cart = next;
  write(keys.cart, cart);
  changed();
}

/** Adds as many as stock allows, counting the same saree with other add-ons. Returns how many were added. */
export async function addToCart(item: CartItem) {
  const saree = (await loadCatalogue()).get(item.id);
  if (!saree) return 0;
  const inBag = cart.filter((i) => i.id === item.id).reduce((sum, i) => sum + i.qty, 0);
  const qty = Math.min(item.qty, stockLimit(saree) - inBag);
  if (qty < 1) return 0;
  const key = lineKey(item);
  const existing = cart.find((i) => lineKey(i) === key);
  saveCart(existing ? cart.map((i) => (i === existing ? { ...i, qty: i.qty + qty } : i)) : [...cart, { ...item, qty }]);
  return qty;
}

export const setQty = (key: string, qty: number) =>
  saveCart(qty < 1 ? cart.filter((i) => lineKey(i) !== key) : cart.map((i) => (lineKey(i) === key ? { ...i, qty } : i)));

export const replaceCart = (items: CartItem[]) => saveCart(items);

export function setCoupon(code: string) {
  couponCode = code;
  write(keys.coupon, code);
  changed();
}

/* ---------- wishlist ---------- */
export const wishlist = () => wish;
export const isWished = (id: string) => wish.includes(id);
export function setWished(id: string, on: boolean) {
  wish = on ? [id, ...wish.filter((w) => w !== id)] : wish.filter((w) => w !== id);
  write(keys.wish, wish);
  changed();
}

/* ---------- recently viewed ---------- */
export const recentlyViewed = () => strings(read(keys.recent));
export const rememberViewed = (id: string) =>
  write(keys.recent, [id, ...recentlyViewed().filter((r) => r !== id)].slice(0, 9));
