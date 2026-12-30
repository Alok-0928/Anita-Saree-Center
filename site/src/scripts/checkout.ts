import { addonLabels, type CartItem, type Customer } from '../lib/cart';
import { inr } from '../lib/format';
import { placeOrder } from '../lib/payments';
import { isEmail, isPhone, isPincode } from '../lib/validate';
import { totalsHtml } from './cart-ui';
import { $, $$, esc, toast } from './dom';
import { cartItems, cartView, replaceCart, setCoupon } from './state';

const form = $<HTMLFormElement>('#checkout')!;
const button = $<HTMLButtonElement>('[data-place]')!;
let placed = false;

const rules: Record<string, (value: string) => string> = {
  name: (v) => (v.length > 1 ? '' : 'Enter your full name.'),
  phone: (v) => (isPhone(v) ? '' : 'Enter a 10-digit mobile number, like 98765 43210.'),
  email: (v) => (!v || isEmail(v) ? '' : 'Check the email address, or leave it empty.'),
  address: (v) => (v.length > 7 ? '' : 'Enter your house number, street and area.'),
  pincode: (v) => (isPincode(v) ? '' : 'Enter a 6-digit PIN code.'),
  city: (v) => (v.length > 1 ? '' : 'Enter your city.'),
  state: (v) => (v ? '' : 'Choose your state.'),
};
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

function check(name: string) {
  const message = rules[name](field(name).value.trim());
  const error = $(`#${name}-e`)!;
  error.textContent = message;
  field(name).setAttribute('aria-invalid', String(!!message));
  if (message) field(name).setAttribute('aria-describedby', error.id);
  else field(name).removeAttribute('aria-describedby');
  return !message;
}
Object.keys(rules).forEach((name) => {
  field(name).addEventListener('change', () => check(name));
  field(name).addEventListener('input', () => field(name).getAttribute('aria-invalid') === 'true' && check(name));
});

const overStock = ({ lines }: Awaited<ReturnType<typeof cartView>>) =>
  lines.find((l) => lines.filter((o) => o.id === l.id).reduce((sum, o) => sum + o.qty, 0) > l.saree.stock);

async function draw() {
  if (placed) return;
  try {
    const view = await cartView();
    const empty = !view.lines.length;
    $('[data-empty]')!.hidden = !empty;
    $('[data-filled]')!.hidden = empty;
    if (empty) return;
    $('[data-lines]')!.innerHTML = view.lines
      .map((l) => `<li><img src="${l.saree.images[0].src}" alt="" width="56" height="56"><span>${esc(l.saree.name)} × ${l.qty}${addonLabels(l).map((a) => `<small>+ ${esc(a)}</small>`).join('')}</span><b>${inr(l.total)}</b></li>`)
      .join('');
    $('[data-totals]')!.innerHTML = totalsHtml(view.totals);
    const over = overStock(view);
    $('[data-stock-error]')!.textContent = over ? `We do not have enough of ${over.saree.name}. Edit your bag to continue.` : '';
    button.disabled = !!over;
  } catch {
    $('[data-stock-error]')!.textContent = 'Your order did not load. Check your connection and refresh the page.';
    button.disabled = true;
  }
}

/** Keeps only the order number and the items for the thank-you page. No name, phone or address. */
function finish(ref: string, items: CartItem[]) {
  placed = true;
  try {
    sessionStorage.setItem('asc-order', JSON.stringify({ ref, items }));
  } catch { /* the thank-you page works without it */ }
  replaceCart([]);
  setCoupon('');
  location.href = '/thank-you';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const wrong = Object.keys(rules).filter((name) => !check(name));
  if (wrong.length) {
    field(wrong[0]).focus();
    return toast('Please check the highlighted details');
  }
  const { lines, totals } = await cartView();
  if (!lines.length || overStock({ lines, totals })) return draw();
  const customer = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()])) as unknown as Customer;
  const ref = `ASC-${Date.now().toString(36).slice(-6).toUpperCase()}`;
  const items = cartItems();
  const result = await placeOrder({ ref, lines, totals, customer });
  if (result.status === 'placed') return finish(ref, items);
  button.hidden = true;
  const box = $('[data-blocked]')!;
  box.hidden = false;
  const link = $<HTMLAnchorElement>('a', box)!;
  link.href = result.url;
  link.onclick = () => void setTimeout(() => finish(ref, items), 300);
  link.focus();
});
// Editing anything after a blocked pop-up means the message must be rebuilt.
form.addEventListener('input', () => {
  button.hidden = false;
  $('[data-blocked]')!.hidden = true;
});

$$('[data-empty]').forEach((el) => (el.hidden = true));
document.addEventListener('shop:change', draw);
draw();
