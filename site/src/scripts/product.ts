import { blouseSizes, store, whatsappLink } from '../config/store';
import { addonLabels, stockLimit, type CartItem } from '../lib/cart';
import { inr } from '../lib/format';
import { $, $$, esc, toast } from './dom';
import { addAndCelebrate } from './shop-ui';
import { loadCatalogue, recentlyViewed, rememberViewed } from './state';

const product = $('[data-product]')!;
const { product: id, name } = product.dataset as { product: string; name: string };
const price = Number(product.dataset.price);

/* ---------- gallery ---------- */
const stage = $('[data-stage]')!;
const slides = $$('[data-slide]', stage);
const goButtons = $$('[data-go]');
let index = 0;
function show(next: number) {
  index = (next + slides.length) % slides.length;
  slides.forEach((s, i) => {
    s.classList.toggle('is-on', i === index);
    s.toggleAttribute('aria-hidden', i !== index);
    if (i !== index) s.setAttribute('aria-hidden', 'true');
  });
  goButtons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.go) === index)));
}
goButtons.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.go))));

/** Left/right swipe. Returns true from `swiped` right after one, so the tap can be ignored. */
function swipe(el: HTMLElement, go: (step: number) => void) {
  let start: { x: number; y: number } | undefined;
  let swiped = false;
  el.addEventListener('pointerdown', (e) => {
    start = { x: e.clientX, y: e.clientY };
    swiped = false;
  });
  addEventListener('pointerup', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y) * 1.3) {
      swiped = true;
      go(dx < 0 ? 1 : -1);
    }
    start = undefined;
  });
  el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('click', (e) => {
    if (!swiped) return;
    e.preventDefault();
    e.stopPropagation();
    swiped = false;
  }, true);
}
swipe(stage, (step) => show(index + step));

/* ---------- larger photo ---------- */
const lightbox = $('[data-lightbox]')!;
const zoomButton = $('[data-zoom-toggle]', lightbox)!;
const zoomImage = $<HTMLImageElement>('img', zoomButton)!;
const drawZoom = () => {
  const source = $<HTMLImageElement>('img', slides[index])!;
  const largest = source.srcset.split(',').at(-1)?.trim().split(' ')[0];
  zoomImage.src = largest || source.src;
  zoomImage.alt = source.alt;
  $('p', lightbox)!.textContent = `${index + 1} of ${slides.length}`;
  zoomButton.classList.remove('is-zoomed');
};
const zoomStep = (step: number) => {
  show(index + step);
  drawZoom();
};
$('#zoom')!.addEventListener('dialog:open', drawZoom);
$$('[data-step]', lightbox).forEach((b) => b.addEventListener('click', () => zoomStep(Number(b.dataset.step))));
$('#zoom')!.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') zoomStep(1);
  if (e.key === 'ArrowLeft') zoomStep(-1);
});
const aim = (e: MouseEvent) => {
  const r = zoomButton.getBoundingClientRect();
  if (!e.clientX && !e.clientY) return; // opened with the keyboard: zoom into the middle
  zoomButton.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
  zoomButton.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`);
};
zoomButton.addEventListener('click', (e) => {
  aim(e);
  zoomButton.classList.toggle('is-zoomed');
});
zoomButton.addEventListener('pointermove', (e) => zoomButton.classList.contains('is-zoomed') && aim(e));

/* ---------- options and price ---------- */
const form = $<HTMLFormElement>('[data-buy]')!;
const boxes = $$<HTMLInputElement>('input[name="addon"]', form);
const sizeBox = $('[data-size]', form);
const size = $<HTMLSelectElement>('[name="blouseSize"]', form);
const note = $<HTMLInputElement>('[name="blouseNote"]', form);
const sizeError = $('[data-size-error]', form);
const buyNow = $<HTMLAnchorElement>('[data-buy-now]', form);
const limit = stockLimit({ stock: Number(product.dataset.stock) });
let qty = 1;

const wantsBlouse = () => !!sizeBox && boxes.some((b) => b.checked && b.closest('.addon')!.contains(sizeBox));
function selection(): CartItem {
  const item: CartItem = { id, qty, addons: boxes.filter((b) => b.checked).map((b) => b.value) };
  if (wantsBlouse()) {
    item.blouseSize = size!.value;
    if (note!.value.trim()) item.blouseNote = note!.value.trim();
  }
  return item;
}

function refresh() {
  const unit = price + boxes.filter((b) => b.checked).reduce((sum, b) => sum + Number(b.dataset.price), 0);
  $$('[data-live-price]').forEach((el) => (el.textContent = inr(unit * qty)));
  $('[data-qty-value]', form)!.textContent = String(qty);
  const [less, more] = $$<HTMLButtonElement>('[data-qty]', form);
  less.disabled = qty <= 1;
  more.disabled = qty >= limit;
  if (sizeBox) sizeBox.hidden = !wantsBlouse();
  $$('[data-look]').forEach((b) => {
    const on = boxes.some((x) => x.value === b.dataset.look && x.checked);
    b.setAttribute('aria-pressed', String(on));
    $('[data-look-text]', b)!.textContent = on ? 'Added' : 'Add';
  });
  if (buyNow) {
    const item = selection();
    const extras = addonLabels(item);
    buyNow.href = whatsappLink(
      [
        `Hello ${store.name}, I would like to buy:`,
        `${name} × ${qty}`,
        ...extras.map((e) => `+ ${e}`),
        `Total: ${inr(unit * qty)} (before shipping)`,
        location.origin + location.pathname,
      ].join('\n'),
    );
  }
}

/** A stitched blouse needs a size before it can go in the bag. */
function sizeOk() {
  if (!wantsBlouse() || size!.value) return true;
  sizeError!.textContent = `Choose a blouse size (${blouseSizes[0]} to ${blouseSizes.at(-1)}) or “Custom”.`;
  size!.setAttribute('aria-invalid', 'true');
  size!.focus();
  return false;
}

form.addEventListener('input', () => {
  if (size?.value || !wantsBlouse()) {
    sizeError && (sizeError.textContent = '');
    size?.removeAttribute('aria-invalid');
  }
  refresh();
});
$$('[data-qty]', form).forEach((b) =>
  b.addEventListener('click', () => {
    qty = Math.min(limit, Math.max(1, qty + Number(b.dataset.qty)));
    refresh();
  }),
);
const add = () => sizeOk() && addAndCelebrate(selection(), $<HTMLImageElement>('img', slides[index]));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  add();
});
$('[data-sticky-add]')?.addEventListener('click', add);
buyNow?.addEventListener('click', (e) => sizeOk() || e.preventDefault());

$$('[data-look]').forEach((b) =>
  b.addEventListener('click', () => {
    const target = boxes.find((x) => x.value === b.dataset.look)!;
    target.checked = !target.checked;
    refresh();
    if (target.checked && wantsBlouse() && target.closest('.addon')!.contains(sizeBox!)) {
      size!.focus();
      toast('Now choose a blouse size');
    }
  }),
);

$('[data-share]')?.addEventListener('click', async () => {
  const link = { title: name, url: location.origin + location.pathname };
  try {
    if (navigator.share) await navigator.share(link);
    else {
      await navigator.clipboard.writeText(link.url);
      toast('Link copied');
    }
  } catch (error) {
    if ((error as Error).name !== 'AbortError') toast('Copy the link from the address bar to share');
  }
});

/* ---------- sticky bar: only after the main button has scrolled away ----------
   The huge bottom margin means "below the screen" still counts as in view, so fast jumps work too. */
const sticky = $('[data-sticky]');
if (sticky)
  new IntersectionObserver(([entry]) => {
    const on = !entry.isIntersecting;
    sticky.classList.toggle('is-on', on);
    sticky.inert = !on;
    clearChat();
  }, { rootMargin: '0px 0px 100000px 0px' }).observe($('[data-main-add]')!);

/* ---------- keep things still ----------
   The sticky photo rests on the bottom of its column, so when an accordion changes the height of the
   text beside it, the photo would jump. Its column keeps the old height until letting go moves nothing. */
const galleryCol = $('[data-gallery-col]')!;
const gallery = $('[data-gallery]')!;
const buyCol = $('[data-buy-col]')!;
const twoColumns = matchMedia('(min-width: 60rem)');
let width = 0;
let held = 0;
function holdGallery(toggled = false) {
  const natural = Math.max(buyCol.offsetHeight, gallery.offsetHeight);
  const top = galleryCol.getBoundingClientRect().top;
  const pin = parseFloat(getComputedStyle(gallery).top) || 0;
  const photoTop = (height: number) => Math.max(top, Math.min(pin, top + height - gallery.offsetHeight));
  const resized = width !== innerWidth;
  width = innerWidth;
  const photoStays = Math.abs(photoTop(natural) - photoTop(held)) < 0.5;
  const pageStays = toggled || scrollY < 1 || held <= natural || top + natural >= innerHeight; // sections below would move up in view
  if (resized || (photoStays && pageStays)) held = natural;
  galleryCol.style.height = twoColumns.matches ? `${held}px` : '';
}

/* The round WhatsApp button, in its usual corner, must not cover the text column. */
function clearChat() {
  const box = buyCol.getBoundingClientRect();
  const size = 72; // the button plus its distance from the corner
  const covers = box.right > document.documentElement.clientWidth - size && box.bottom > innerHeight - size && box.top < innerHeight;
  document.body.classList.toggle('chat-away', covers && !sticky?.classList.contains('is-on'));
}
let frame = 0;
const settle = () => {
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    holdGallery();
    clearChat();
  });
};
addEventListener('scroll', settle, { passive: true });
addEventListener('resize', settle);
// Runs after layout and before the screen is drawn, so the jump is never seen.
new ResizeObserver(() => {
  holdGallery(true);
  clearChat();
}).observe(buyCol);

/* ---------- recently viewed ---------- */
async function showRecent() {
  const ids = recentlyViewed().filter((r) => r !== id);
  rememberViewed(id);
  if (!ids.length) return;
  const catalogue = await loadCatalogue();
  const list = ids.flatMap((r) => catalogue.get(r) ?? []).slice(0, 8);
  if (!list.length) return;
  $('[data-recent] [data-track]')!.innerHTML = list
    .map((s) => `<li><a class="mini" href="/sarees/${s.slug}"><img src="${s.images[0].src}" alt="" width="240" height="240" loading="lazy"><b>${esc(s.name)}</b><span>${inr(s.price)}</span></a></li>`)
    .join('');
  $('[data-recent]')!.hidden = false;
}

refresh();
addEventListener('pageshow', refresh); // the browser may restore ticked boxes on Back
showRecent().catch(() => {});
