/* Draws the bag. The drawer and the /cart page share this markup; cart.css lays each one out. */
import { store } from '../config/store';
import { addonLabels, checkCoupon, stockLimit, type CartLine, type Totals } from '../lib/cart';
import { inr } from '../lib/format';
import { $, $$, esc, toast } from './dom';
import { cartItems, cartView, savedCoupon, setCoupon, setQty, setWished } from './state';

let couponMessage = '';
let couponInput = '';

const lineHtml = (line: CartLine, lines: CartLine[]) => {
  const { saree, qty, key } = line;
  const inBag = lines.filter((l) => l.id === line.id).reduce((sum, l) => sum + l.qty, 0);
  const k = esc(key);
  const name = esc(saree.name);
  const over = inBag > saree.stock;
  return `<li class="line" data-key="${k}" data-id="${saree.id}">
    <a class="line__img" href="/sarees/${saree.slug}" tabindex="-1" aria-hidden="true"><img src="${saree.images[0].src}" alt="" width="96" height="96" loading="lazy"></a>
    <div class="line__info">
      <a class="line__name" href="/sarees/${saree.slug}">${name}</a>
      <ul class="line__extras">${['Fall & pico (free)', ...addonLabels(line)].map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      ${over ? `<p class="field-error">${saree.stock ? `Only ${saree.stock} left. Please reduce the quantity.` : 'Out of stock. Please remove it to continue.'}</p>` : ''}
      <div class="line__row">
        <div class="stepper">
          <button type="button" data-step="-1" data-f="minus-${k}" aria-label="One less ${name}">–</button>
          <span aria-label="Quantity">${qty}</span>
          <button type="button" data-step="1" data-f="plus-${k}" aria-label="One more ${name}" ${inBag >= stockLimit(saree) ? 'disabled' : ''}>+</button>
        </div>
        <b class="line__price">${inr(line.total)}</b>
      </div>
      <div class="line__actions">
        <button type="button" data-remove data-f="remove-${k}" aria-label="Remove ${name}">Remove</button>
        <button type="button" data-save data-f="save-${k}" aria-label="Move ${name} to wishlist">Save to wishlist</button>
      </div>
    </div>
  </li>`;
};

export const progressHtml = ({ toFreeShipping, subtotal }: Totals) => `<div class="ship">
    <p>${toFreeShipping ? `Add <b>${inr(toFreeShipping)}</b> more for free shipping` : '<b>Your order ships free</b>'}</p>
    <div class="ship__bar"><i style="width:${Math.min(100, (subtotal / store.freeShippingFrom) * 100)}%"></i></div>
  </div>`;

export const totalsHtml = (t: Totals) => `<dl class="totals">
    <div><dt>Subtotal</dt><dd>${inr(t.subtotal)}</dd></div>
    ${t.coupon ? `<div class="is-saving"><dt>Coupon ${t.coupon.code}</dt><dd>–${inr(t.discount)}</dd></div>` : ''}
    <div><dt>Shipping</dt><dd>${t.shipping ? inr(t.shipping) : 'Free'}</dd></div>
    <div class="totals__sum"><dt>Total</dt><dd>${inr(t.total)}</dd></div>
    ${t.savings ? `<div class="is-saving"><dt>You save on MRP</dt><dd>${inr(t.savings)}</dd></div>` : ''}
  </dl>`;

const couponHtml = (t: Totals, id: string) => {
  if (t.coupon)
    return `<div class="coupon coupon--on"><p><b>${t.coupon.code}</b> applied. ${esc(t.coupon.label)}</p><button type="button" data-coupon-remove data-f="coupon">Remove</button></div>`;
  const message = couponMessage || t.couponError;
  return `<form class="coupon" data-coupon novalidate>
    <label class="label" for="coupon-${id}">Coupon code</label>
    <div><input class="input" id="coupon-${id}" name="code" autocomplete="off" autocapitalize="characters" data-f="coupon" value="${esc(couponInput || savedCoupon())}" ${message ? `aria-invalid="true" aria-describedby="coupon-${id}-msg"` : ''}>
    <button class="btn btn--line btn--small" type="submit" data-f="coupon">Apply</button></div>
    <p class="field-error" id="coupon-${id}-msg" role="alert">${esc(message)}</p>
  </form>`;
};

const emptyHtml = `<div class="cart-empty">
    <h3>Your bag is empty</h3>
    <p class="muted">Pick a saree you like and it will wait for you here.</p>
    <a class="btn" href="/shop">Shop sarees</a>
  </div>`;

let latest = 0;

export async function renderCart() {
  const turn = ++latest;
  const roots = $$('[data-cart]');
  if (!roots.length) return;
  // Nothing in the bag: no need to download the catalogue.
  if (!cartItems().length) return roots.forEach((root) => (root.innerHTML = emptyHtml));

  let view;
  try {
    view = await cartView();
  } catch {
    roots.forEach((root) => {
      root.innerHTML = '<div class="cart-empty"><h3>We could not load your bag</h3><p class="muted">Check your connection and try again. Your sarees are still saved.</p><button class="btn" type="button" data-cart-retry>Try again</button></div>';
    });
    return;
  }
  if (turn !== latest) return; // the bag changed while loading: a newer draw is on its way
  const { lines, totals } = view;
  const blocked = lines.some((l) => lines.filter((o) => o.id === l.id).reduce((s, o) => s + o.qty, 0) > l.saree.stock);

  for (const root of roots) {
    if (!lines.length) {
      root.innerHTML = emptyHtml;
      continue;
    }
    const mode = root.dataset.cart!;
    const focused = root.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.f : undefined;
    const scroll = $('.cart__main', root)?.scrollTop ?? 0;
    root.innerHTML = `<div class="cart__main">
        ${progressHtml(totals)}
        <ul class="lines">${lines.map((l) => lineHtml(l, lines)).join('')}</ul>
        ${mode === 'drawer' ? couponHtml(totals, mode) : ''}
      </div>
      <div class="cart__side">
        ${mode === 'page' ? `<h2>Order summary</h2>${couponHtml(totals, mode)}` : ''}
        ${totalsHtml(totals)}
        ${blocked ? '<p class="field-error">Please fix the items marked above to check out.</p><button class="btn btn--full" type="button" disabled>Checkout</button>' : '<a class="btn btn--full" href="/checkout">Checkout</a>'}
        ${mode === 'drawer' ? '<a class="text-link" href="/cart">View full bag</a>' : '<p class="muted small">No payment is taken here. We confirm your order on WhatsApp.</p>'}
      </div>`;
    $('.cart__main', root)!.scrollTop = scroll;
    if (focused) {
      const again = $$<HTMLButtonElement>('[data-f]', root).find((el) => el.dataset.f === focused && !el.disabled);
      (again ?? root.closest('dialog')?.querySelector<HTMLElement>('[data-close]') ?? $('a, button', root))?.focus();
    }
  }
}

export function initCart() {
  document.addEventListener('shop:change', renderCart);

  document.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-cart] button');
    if (!button) return;
    if ('cartRetry' in button.dataset) return void renderCart();
    if ('couponRemove' in button.dataset) {
      couponMessage = couponInput = '';
      return setCoupon('');
    }
    const line = button.closest<HTMLElement>('.line');
    if (!line) return;
    const key = line.dataset.key!;
    const qty = Number($('.stepper span', line)!.textContent);
    if (button.dataset.step) setQty(key, qty + Number(button.dataset.step));
    else if ('remove' in button.dataset) {
      setQty(key, 0);
      toast('Removed from your bag');
    } else if ('save' in button.dataset) {
      setWished(line.dataset.id!, true);
      setQty(key, 0);
      toast('Moved to your wishlist');
    }
  });

  document.addEventListener('submit', async (event) => {
    const form = (event.target as HTMLElement).closest<HTMLFormElement>('[data-coupon]');
    if (!form) return;
    event.preventDefault();
    const code = String(new FormData(form).get('code'));
    couponInput = code;
    const { totals } = await cartView();
    const result = checkCoupon(code, totals.subtotal);
    couponMessage = result.ok ? '' : result.message;
    setCoupon(result.ok ? result.coupon.code : '');
    if (result.ok) toast(`${result.coupon.code} applied`);
  });

  renderCart();
}
