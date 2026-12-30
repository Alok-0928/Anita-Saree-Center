/* Buttons that appear all over the site: add to bag, wishlist hearts, quick view, search. */
import { percentOff, inr } from '../lib/format';
import type { CartItem, CatalogueItem } from '../lib/cart';
import { $, $$, esc, motionOk, openDialog, toast } from './dom';
import { addToCart, cartCount, isWished, loadCatalogue, setWished, wishlist } from './state';

const priceHtml = (s: CatalogueItem) =>
  `<p class="price"><b>${inr(s.price)}</b>${s.mrp > s.price ? `<s><span class="sr-only">MRP </span>${inr(s.mrp)}</s><em>${percentOff(s)}% off</em>` : ''}</p>`;

/* ---------- add to bag, with the small photo flying to the bag icon ---------- */
async function fly(from: DOMRect, src: string) {
  const to = $('[data-bag-icon]')?.getBoundingClientRect();
  if (!motionOk() || !to || !from.width) return;
  const img = Object.assign(new Image(), { src, alt: '' });
  const size = Math.min(from.width, 180);
  const left = from.left + (from.width - size) / 2;
  const top = Math.max(from.top, 80);
  Object.assign(img.style, {
    position: 'fixed', zIndex: '60', left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px`,
    objectFit: 'cover', borderRadius: '10px', pointerEvents: 'none', boxShadow: 'var(--shadow-pop)',
  });
  document.body.append(img);
  const x = to.left + to.width / 2 - left - size / 2;
  const y = to.top + to.height / 2 - top - size / 2;
  await img.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${x * 0.5}px, ${y * 0.5 - 40}px) scale(0.55)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x}px, ${y}px) scale(0.12)`, opacity: 0.4 },
    ],
    { duration: 700, easing: 'cubic-bezier(0.45, 0.05, 0.3, 1)' },
  ).finished.catch(() => {});
  img.remove();
}

export async function addAndCelebrate(item: CartItem, image: HTMLImageElement | null) {
  const from = image?.getBoundingClientRect();
  const src = image?.currentSrc || image?.src;
  let added = 0;
  try {
    added = await addToCart(item);
  } catch {
    return toast('That did not work. Check your connection and try again.');
  }
  if (!added) return toast('You already have all we have in stock in your bag');
  $<HTMLDialogElement>('#quick-view[open]')?.close();
  if (from && src) await fly(from, src);
  if (motionOk())
    $$('[data-count="bag"]').forEach((b) =>
      b.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 0.9 }, { scale: 1 }], { duration: 450, easing: 'ease-out' }),
    );
  openDialog('bag');
  toast(added < item.qty ? `Only ${added} more in stock, so we added ${added}` : 'Added to your bag');
}

/* ---------- badges and hearts ---------- */
export function sync() {
  const counts: Record<string, number> = { bag: cartCount(), wishlist: wishlist().length };
  $$('[data-count]').forEach((el) => {
    const n = counts[el.dataset.count!];
    el.textContent = String(n);
    el.classList.toggle('is-zero', n === 0);
  });
  $$('[data-wish]').forEach((el) => {
    const on = isWished(el.dataset.wish!);
    el.setAttribute('aria-pressed', String(on));
    const text = $('[data-wish-text]', el);
    if (text) text.textContent = on ? 'Saved' : 'Wishlist';
  });
}

/* ---------- quick view ---------- */
async function quickView(id: string) {
  const body = $('#quick-view-body');
  if (!body) return;
  let saree: CatalogueItem | undefined;
  try {
    saree = (await loadCatalogue()).get(id);
  } catch {
    return toast('That did not load. Check your connection and try again.');
  }
  if (!saree) return;
  const s = saree;
  body.innerHTML = `
    <div class="qv__gallery">
      <img class="qv__main" src="${s.images[0].src}" alt="${esc(s.images[0].alt)}" width="480" height="480">
      <div class="qv__thumbs">${s.images
        .map((im, i) => `<button type="button" data-qv="${i}" aria-label="Show ${esc(im.alt)}" aria-pressed="${i === 0}"><img src="${im.src}" alt="" width="72" height="72"></button>`)
        .join('')}</div>
    </div>
    <div class="qv__info">
      <p class="muted small">${esc(s.collection)}</p>
      <h2 id="quick-view-title">${esc(s.name)}</h2>
      ${priceHtml(s)}
      <p>${esc(s.description)}</p>
      <p class="muted small">Fall & pico included free</p>
      <button class="btn btn--full" type="button" data-add="${s.id}" ${s.stock ? '' : 'disabled'}>${s.stock ? 'Add to bag' : 'Out of stock'}</button>
      <a class="text-link" href="/sarees/${s.slug}">See full details and add-ons</a>
    </div>`;
  body.onclick = (event) => {
    const thumb = (event.target as HTMLElement).closest<HTMLElement>('[data-qv]');
    if (!thumb) return;
    const image = s.images[Number(thumb.dataset.qv)];
    Object.assign($<HTMLImageElement>('.qv__main', body)!, image);
    $$('[data-qv]', body).forEach((t) => t.setAttribute('aria-pressed', String(t === thumb)));
  };
  openDialog('quick-view');
}

/* ---------- search ---------- */
export const matches = (haystack: string, query: string) =>
  query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));

function initSearch() {
  const input = $<HTMLInputElement>('#search-input');
  const results = $('#search-results');
  const idle = $('#search-idle');
  if (!input || !results || !idle) return;
  const run = async () => {
    const query = input.value.trim();
    idle.hidden = query.length > 0;
    if (!query) return void (results.innerHTML = '');
    let list: CatalogueItem[];
    try {
      list = [...(await loadCatalogue()).values()];
    } catch {
      results.innerHTML = '<p class="muted">Search is not loading. Check your connection and try again.</p>';
      return;
    }
    if (input.value.trim() !== query) return; // a newer search is running
    const found = list.filter((s) => matches(s.search, query));
    results.innerHTML = found.length
      ? `<p class="muted small">${found.length} ${found.length === 1 ? 'saree' : 'sarees'}</p><ul>${found
          .slice(0, 5)
          .map((s) => `<li><a href="/sarees/${s.slug}"><img src="${s.images[0].src}" alt="" width="64" height="64"><span><b>${esc(s.name)}</b>${priceHtml(s)}</span></a></li>`)
          .join('')}</ul><a class="text-link" href="/search?q=${encodeURIComponent(query)}">See all results</a>`
      : `<p>No sarees match “${esc(query)}”. Try a colour like “pink” or a fabric like “chiffon”.</p>`;
  };
  input.addEventListener('input', run);
  $('#search')?.addEventListener('dialog:open', () => {
    loadCatalogue().catch(() => {});
    input.select();
  });
}

export function initShop() {
  document.addEventListener('shop:change', sync);
  sync();
  document.addEventListener('click', (event) => {
    const el = (event.target as HTMLElement).closest<HTMLElement>('[data-add], [data-wish], [data-quick]');
    if (!el) return;
    if (el.dataset.add) {
      const image = $<HTMLImageElement>('img', el.closest<HTMLElement>('[data-card], #quick-view-body') ?? undefined);
      addAndCelebrate({ id: el.dataset.add, qty: 1, addons: [] }, image);
    } else if (el.dataset.wish) {
      const on = !isWished(el.dataset.wish);
      setWished(el.dataset.wish, on);
      toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist');
    } else if (el.dataset.quick) quickView(el.dataset.quick);
  });
  initSearch();
}
