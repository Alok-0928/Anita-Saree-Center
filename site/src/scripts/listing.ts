/* Filters and sorting. The page address always holds the current choice, so it can be shared. */
import { inr } from '../lib/format';
import { $, $$, esc } from './dom';
import { matches } from './shop-ui';

const root = $('[data-listing]')!;
const form = $<HTMLFormElement>('#filters')!;
const grid = $('[data-grid]')!;
const cards = $$(':scope > li', grid);
const bounds = { min: Number(root.dataset.min), max: Number(root.dataset.max) };
const groups = ['collection', 'occasion', 'colour'] as const;
const query = new URLSearchParams(location.search).get('q')?.trim() ?? '';

const box = (name: string) => $$<HTMLInputElement>(`input[type="checkbox"][name="${name}"]`, form);
const slider = (name: 'min' | 'max') => $<HTMLInputElement>(`input[name="${name}"]`, form);
const sort = $<HTMLSelectElement>('select[name="sort"]')!;

/* ---------- address → form ---------- */
function readUrl() {
  const params = new URLSearchParams(location.search);
  for (const name of groups) {
    const values = params.getAll(name);
    box(name).forEach((b) => (b.checked = values.includes(b.value)));
  }
  for (const name of ['sale', 'stock']) box(name).forEach((b) => (b.checked = params.get(name) === '1'));
  for (const name of ['min', 'max'] as const) {
    const value = Number(params.get(name));
    const input = slider(name);
    if (input) input.value = String(params.has(name) && Number.isFinite(value) ? value : bounds[name]);
  }
  sort.value = params.get('sort') ?? '';
  if (sort.selectedIndex < 0) sort.value = '';
}

const state = () => ({
  collection: box('collection').filter((b) => b.checked).map((b) => b.value),
  occasion: box('occasion').filter((b) => b.checked).map((b) => b.value),
  colour: box('colour').filter((b) => b.checked).map((b) => b.value),
  min: Number(slider('min')?.value ?? bounds.min),
  max: Number(slider('max')?.value ?? bounds.max),
  sale: box('sale')[0].checked,
  stock: box('stock')[0].checked,
  sort: sort.value,
});

function writeUrl(s: ReturnType<typeof state>) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  groups.forEach((name) => s[name].forEach((v) => params.append(name, v)));
  if (s.min > bounds.min) params.set('min', String(s.min));
  if (s.max < bounds.max) params.set('max', String(s.max));
  if (s.sale) params.set('sale', '1');
  if (s.stock) params.set('stock', '1');
  if (s.sort) params.set('sort', s.sort);
  const text = params.toString();
  history.replaceState(null, '', text ? `?${text}` : location.pathname);
}

const num = (card: HTMLElement, key: string) => Number(card.dataset[key]);
const off = (card: HTMLElement) => 1 - num(card, 'price') / num(card, 'mrp');
const byRank = (a: HTMLElement, b: HTMLElement) => num(a, 'rank') - num(b, 'rank');
const order: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
  newest: (a, b) => num(b, 'added') - num(a, 'added'),
  'price-asc': (a, b) => num(a, 'price') - num(b, 'price'),
  'price-desc': (a, b) => num(b, 'price') - num(a, 'price'),
  discount: (a, b) => off(b) - off(a),
};

function apply(updateUrl = true) {
  const s = state();
  let shown = 0;
  for (const card of cards) {
    const d = card.dataset;
    const price = num(card, 'price');
    const ok =
      (!s.collection.length || s.collection.includes(d.collection!)) &&
      (!s.occasion.length || d.occasion!.split('|').some((o) => s.occasion.includes(o))) &&
      (!s.colour.length || s.colour.includes(d.colour!)) &&
      price >= s.min && price <= s.max &&
      (!s.sale || num(card, 'mrp') > price) &&
      (!s.stock || num(card, 'stock') > 0) &&
      (!query || matches(d.search!, query));
    card.hidden = !ok;
    if (ok) shown++;
  }
  const compare = order[s.sort] ?? byRank;
  grid.append(...[...cards].sort((a, b) => compare(a, b) || byRank(a, b)));

  const word = shown === 1 ? 'saree' : 'sarees';
  $('[data-count-text]')!.textContent = `${shown} ${word}${query ? ` for “${query}”` : ''}`;
  $('[data-show]')!.textContent = `Show ${shown} ${word}`;
  $('[data-none]')!.hidden = shown > 0;
  if (query) $('[data-none-text]')!.textContent = `We could not find “${query}”. Try a colour like “pink” or a fabric like “chiffon”.`;

  const span = bounds.max - bounds.min || 1;
  form.style.setProperty('--lo', `${((s.min - bounds.min) / span) * 100}%`);
  form.style.setProperty('--hi', `${((s.max - bounds.min) / span) * 100}%`);
  const text = $('[data-price-text]', form);
  if (text) text.textContent = `${inr(s.min)} to ${inr(s.max)}`;

  const chips = $$<HTMLInputElement>('input[type="checkbox"]:checked', form).map((b) => ({ key: `${b.name}:${b.value}`, label: b.dataset.label! }));
  if (s.min > bounds.min || s.max < bounds.max) chips.push({ key: 'price', label: `${inr(s.min)} to ${inr(s.max)}` });
  const bar = $('[data-chips]')!;
  bar.hidden = !chips.length;
  bar.innerHTML = chips.length
    ? chips.map((c) => `<button type="button" data-chip="${esc(c.key)}" aria-label="Remove filter ${esc(c.label)}">${esc(c.label)} <span aria-hidden="true">×</span></button>`).join('') +
      '<button type="button" class="clear" data-clear>Clear all</button>'
    : '';
  $('[data-active-count]')!.textContent = chips.length ? `(${chips.length})` : '';
  if (updateUrl) writeUrl(s);
}

const resetPrice = () => (['min', 'max'] as const).forEach((n) => { const input = slider(n); if (input) input.value = String(bounds[n]); });

form.addEventListener('input', (event) => {
  // The two price handles may meet but not cross.
  const target = event.target as HTMLInputElement;
  const [lo, hi] = [slider('min'), slider('max')];
  if (lo && hi && Number(lo.value) > Number(hi.value)) target.value = target === lo ? hi.value : lo.value;
  if (lo && hi) lo.style.zIndex = Number(lo.value) > (bounds.min + bounds.max) / 2 ? '1' : '';
  apply();
});
form.addEventListener('submit', (event) => event.preventDefault());
sort.addEventListener('change', () => apply());

document.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLElement>('[data-chip], [data-clear]');
  if (!button) return;
  const key = button.dataset.chip;
  if (key === 'price') resetPrice();
  else if (key) box(key.split(':')[0]).filter((b) => `${b.name}:${b.value}` === key).forEach((b) => (b.checked = false));
  else {
    $$<HTMLInputElement>('input[type="checkbox"]', form).forEach((b) => (b.checked = false));
    resetPrice();
  }
  const inBar = button.closest('[data-chips]');
  apply();
  if (inBar) ($('[data-chips] button') ?? sort).focus();
});

/* The same form sits in the side column on desktop and in the bottom sheet on phones. */
const wide = matchMedia('(min-width: 64rem)');
const place = () => $(wide.matches ? '[data-filter-home]' : '[data-filter-sheet]')!.append(form);
wide.addEventListener('change', () => {
  $<HTMLDialogElement>('#filter-sheet')!.close();
  place();
});
place();

const find = $<HTMLInputElement>('#find');
if (find) find.value = query;
readUrl();
apply(false);
