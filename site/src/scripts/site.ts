/* Runs on every page. */
import { initCart } from './cart-ui';
import { $, $$, initDialogs, motionOk } from './dom';
import { initShop } from './shop-ui';

/* Header gets shorter once the page scrolls. The gap between the two numbers stops flicker. */
function initHeader() {
  const header = $('.site-header')!;
  const onScroll = () => {
    if (scrollY > 120) header.classList.add('is-small');
    else if (scrollY < 100) header.classList.remove('is-small');
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mega menus: hover with a mouse, click or Enter with a keyboard. Esc closes. */
  const items = $$('[data-menu]', header);
  const set = (item: HTMLElement, open: boolean) => {
    item.classList.toggle('is-open', open);
    $('button', item)!.setAttribute('aria-expanded', String(open));
  };
  const closeAll = () => items.forEach((item) => set(item, false));
  for (const item of items) {
    let timer: ReturnType<typeof setTimeout>;
    item.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      items.forEach((other) => set(other, other === item));
    });
    item.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') timer = setTimeout(() => set(item, false), 180);
    });
    $('button', item)!.addEventListener('click', (e) => {
      const byKeyboard = (e as PointerEvent).detail === 0;
      const open = !item.classList.contains('is-open') || (!byKeyboard && matchMedia('(hover: hover)').matches);
      items.forEach((other) => set(other, other === item && open));
    });
    item.addEventListener('focusout', (e) => {
      if (e.relatedTarget && !item.contains(e.relatedTarget as Node)) set(item, false);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = items.find((item) => item.classList.contains('is-open'));
    if (!open) return;
    if (open.contains(document.activeElement)) $('button', open)!.focus();
    closeAll();
  });
  document.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('[data-menu]')) closeAll();
  });
}

function initAnnouncements() {
  const bar = $('[data-announce]');
  if (!bar) return;
  const lines = $$('p', bar);
  const pause = $('button', bar)!;
  let index = 0;
  let paused = !motionOk();
  pause.hidden = paused;
  setInterval(() => {
    if (paused || document.hidden || bar.matches(':hover')) return;
    lines[index].classList.remove('is-on');
    index = (index + 1) % lines.length;
    lines[index].classList.add('is-on');
  }, 4000);
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.classList.toggle('is-paused', paused);
    pause.setAttribute('aria-label', paused ? 'Play announcements' : 'Pause announcements');
  });
}

/* Adds .is-in when something comes into view and removes it once it is well off screen, so effects replay.
   The two zones differ on purpose: a block that moves as it resets must not count as visible again. */
function initReveal() {
  const targets = $$('[data-reveal], [data-inview]');
  const enter = new IntersectionObserver(
    (entries) =>
      entries
        .filter((e) => e.isIntersecting && !e.target.classList.contains('is-in'))
        .forEach((e, i) => {
          const el = e.target as HTMLElement;
          el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`);
          el.classList.add('is-in');
        }),
    { rootMargin: '0px 0px -6% 0px' },
  );
  const leave = new IntersectionObserver(
    (entries) => entries.forEach((e) => !e.isIntersecting && e.target.classList.remove('is-in')),
    { rootMargin: '80px' },
  );
  targets.forEach((t) => {
    leave.observe(t);
    enter.observe(t);
  });
}

/* Two-dot switch on product cards for touch screens. */
function initFoldSwitch() {
  document.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-fold]');
    if (!button) return;
    const draped = button.closest('[data-card]')!.classList.toggle('is-draped');
    button.setAttribute('aria-pressed', String(draped));
    $('span', button)!.textContent = draped ? 'Draped' : 'Folded';
  });
}

/* Drag a row with the mouse. Touch already swipes by itself. */
function dragToScroll(track: HTMLElement) {
  let startX = 0;
  let startLeft = 0;
  let dragging = false;
  let moved = false;
  track.addEventListener('dragstart', (e) => e.preventDefault());
  track.addEventListener('pointerdown', (e) => {
    moved = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true;
    startX = e.clientX;
    startLeft = track.scrollLeft;
  });
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) moved = true;
    if (!moved) return;
    track.style.scrollSnapType = 'none';
    track.style.userSelect = 'none';
    track.scrollLeft = startLeft - dx;
  });
  const stop = () => {
    if (!dragging) return;
    dragging = false;
    if (!moved) return;
    // Glide to the nearest card, then hand control back to the browser's own snapping.
    const items = [...track.children] as HTMLElement[];
    const pad = parseFloat(getComputedStyle(track).paddingLeft);
    const nearest = items.reduce((best, el) => (Math.abs(el.offsetLeft - pad - track.scrollLeft) < Math.abs(best - track.scrollLeft) ? el.offsetLeft - pad : best), Infinity);
    track.scrollTo({ left: nearest, behavior: motionOk() ? 'smooth' : 'auto' });
    setTimeout(() => {
      if (dragging) return;
      track.style.scrollSnapType = '';
      track.style.userSelect = '';
    }, 500);
  };
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);
  // A drag that ends on a card must not open it.
  track.addEventListener('click', (e) => {
    if (!moved) return;
    e.preventDefault();
    e.stopPropagation();
    moved = false;
  }, true);
}

/* Carousels: arrows scroll a native scroll-snap row. */
function initRails() {
  $$('[data-rail]').forEach((rail) => {
    const track = $('[data-track]', rail)!;
    const [prev, next] = $$<HTMLButtonElement>('[data-dir]', rail);
    const update = () => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
      prev.parentElement!.hidden = track.scrollWidth <= track.clientWidth + 8;
    };
    [prev, next].forEach((b) =>
      b.addEventListener('click', () =>
        track.scrollBy({ left: Number(b.dataset.dir) * track.clientWidth * 0.8, behavior: motionOk() ? 'smooth' : 'auto' }),
      ),
    );
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
    dragToScroll(track);
  });
}

initDialogs();
initHeader();
initAnnouncements();
initShop();
initCart();
initReveal();
initFoldSwitch();
initRails();
document.documentElement.dataset.ready = '';
