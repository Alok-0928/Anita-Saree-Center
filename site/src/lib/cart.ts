/* Cart maths and the WhatsApp message. No browser APIs, so it is easy to test. */
import { addons, blouseSizes, coupons, store, type Coupon } from '../config/store';
import { inr } from './format';

/** What the browser knows about a saree. Built by src/pages/catalogue.json.ts */
export interface CatalogueItem {
  id: string;
  slug: string;
  name: string;
  collection: string;
  colour: string;
  description: string;
  search: string;
  price: number;
  mrp: number;
  stock: number;
  images: { src: string; alt: string }[];
}

export interface CartItem {
  id: string;
  qty: number;
  addons: string[];
  blouseSize?: string;
  blouseNote?: string;
}

export interface CartLine extends CartItem {
  key: string;
  saree: CatalogueItem;
  /** Saree plus add-ons, for one piece. */
  unit: number;
  total: number;
}

export const lineKey = (item: CartItem) =>
  [item.id, [...item.addons].sort().join('+'), item.blouseSize ?? '', item.blouseNote ?? ''].join('|');

export const stockLimit = (saree: { stock: number }) => Math.min(saree.stock, store.maxPerSaree);

/** Joins saved items with current prices. Sarees that no longer exist are dropped. */
export function toLines(items: CartItem[], catalogue: Map<string, CatalogueItem>): CartLine[] {
  return items.flatMap((item) => {
    const saree = catalogue.get(item.id);
    if (!saree) return [];
    const extras = addons.filter((a) => item.addons.includes(a.id)).reduce((sum, a) => sum + a.price, 0);
    const unit = saree.price + extras;
    return [{ ...item, key: lineKey(item), saree, unit, total: unit * item.qty }];
  });
}

export type CouponResult = { ok: true; coupon: Coupon } | { ok: false; message: string };

export function checkCoupon(input: string, subtotal: number): CouponResult {
  const code = input.trim().toUpperCase();
  if (!code) return { ok: false, message: 'Enter a coupon code.' };
  const coupon = coupons.find((c) => c.code === code);
  if (!coupon) return { ok: false, message: `“${code}” is not a valid code. Check the spelling and try again.` };
  if (subtotal < coupon.minSubtotal)
    return { ok: false, message: `${code} works on bags of ${inr(coupon.minSubtotal)} or more. Add ${inr(coupon.minSubtotal - subtotal)} to use it.` };
  return { ok: true, coupon };
}

export function getTotals(lines: CartLine[], couponCode = '') {
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const savings = lines.reduce((sum, l) => sum + (l.saree.mrp - l.saree.price) * l.qty, 0);
  const result = couponCode ? checkCoupon(couponCode, subtotal) : undefined;
  const coupon = result?.ok ? result.coupon : undefined;
  const discount = !coupon
    ? 0
    : Math.min(subtotal, coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value);
  const shipping = !lines.length || subtotal >= store.freeShippingFrom ? 0 : store.shippingFee;
  return {
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    subtotal,
    savings,
    coupon,
    couponError: result && !result.ok ? result.message : '',
    discount,
    shipping,
    toFreeShipping: Math.max(0, store.freeShippingFrom - subtotal),
    total: subtotal - discount + shipping,
  };
}
export type Totals = ReturnType<typeof getTotals>;

/** "Blouse stitching (size 36)", "Gift wrap" … */
export const addonLabels = (item: CartItem) =>
  addons
    .filter((a) => item.addons.includes(a.id))
    .map((a) => {
      if (!a.needsSize) return a.name;
      const size = blouseSizes.includes(item.blouseSize ?? '') ? `size ${item.blouseSize}` : 'custom size';
      return `${a.name} (${size}${item.blouseNote ? `: ${item.blouseNote}` : ''})`;
    });

export interface Customer {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  state: string;
  note: string;
  payment: string;
}

export function orderMessage(ref: string, lines: CartLine[], totals: Totals, customer: Customer) {
  const items = lines.flatMap((l, i) => [
    `${i + 1}. ${l.saree.name} × ${l.qty} – ${inr(l.total)}`,
    ...addonLabels(l).map((label) => `   + ${label}`),
  ]);
  return [
    `*New order for ${store.name}*`,
    `Order ref: ${ref}`,
    '',
    '*Items*',
    ...items,
    '(Free fall & pico on every saree)',
    '',
    `Subtotal: ${inr(totals.subtotal)}`,
    ...(totals.coupon ? [`Coupon ${totals.coupon.code}: –${inr(totals.discount)}`] : []),
    `Shipping: ${totals.shipping ? inr(totals.shipping) : 'Free'}`,
    `*Total: ${inr(totals.total)}*`,
    '',
    '*Deliver to*',
    customer.name,
    customer.address,
    `${customer.city}, ${customer.state} – ${customer.pincode}`,
    `Phone: ${customer.phone}`,
    ...(customer.email ? [`Email: ${customer.email}`] : []),
    ...(customer.note ? [`Note: ${customer.note}`] : []),
    '',
    `Payment: ${customer.payment}`,
    'Please confirm availability and payment.',
  ].join('\n');
}
