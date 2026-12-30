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
  // On touch screens a swipe row plays as a whole, once, so nothing animates under the finger.
  const touch = matchMedia('(hover: none)').matches;
  const groups = new Map<Element, HTMLElement[]>();
  $$('[data-reveal], [data-inview]').forEach((el) => {
    const key = (touch && el.closest('.swipe-row')) || el;
    groups.set(key, [...(groups.get(key) ?? []), el]);
  });
  const enter = new IntersectionObserver(
    (entries) =>
      entries
        .filter((e) => e.isIntersecting)
        .flatMap((e) => groups.get(e.target)!)
        .filter((el) => !el.classList.contains('is-in'))
        .forEach((el, i) => {
          el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`);
          el.classList.add('is-in');
        }),
    { rootMargin: '0px 0px -6% 0px' },
  );
  const leave = new IntersectionObserver(
    (entries) => entries.forEach((e) => !e.isIntersecting && groups.get(e.target)!.forEach((el) => el.classList.remove('is-in'))),
    { rootMargin: '80px' },
  );
  for (const key of groups.keys()) {
    leave.observe(key);
    enter.observe(key);
  }
}

/* Phones: "2 / 5" under each swipe row, and no WhatsApp button on top of cards or prices. */
function initSwipeRows() {
  const low = new Set<Element>(); // rows and card texts in the bottom strip of the screen, where the button is
  const strip = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? low.add(e.target) : low.delete(e.target)));
      document.body.classList.toggle('chat-row', low.size > 0);
    },
    { rootMargin: document.querySelector('[data-listing]') ? '-79% 0px 0px 0px' : '-88% 0px 0px 0px' },
  );
  $$('.saree-grid .info').forEach((info) => strip.observe(info));
  $$('.swipe-row').forEach((row) => {
    const count = row.nextElementSibling!;
    const update = () => {
      const cards = [...row.children] as HTMLElement[];
      if (cards.length < 2) return;
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      const atEnd = row.scrollLeft > 0 && row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
      const text = `${atEnd ? cards.length : Math.min(cards.length, Math.round(row.scrollLeft / step) + 1)} / ${cards.length}`;
      if (count.textContent !== text) count.textContent = text;
    };
    row.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(row);
    strip.observe(row);
  });
}

/* Folded or draped photo on product cards: the dots, and on phones also a tap or a swipe on the photo.
   In a swipe row a swipe moves the row, so there only the tap and the dots switch. */
function initFoldSwitch() {
  const phone = matchMedia('(max-width: 47.99rem)');
  const set = (button: HTMLElement, draped: boolean) => {
    button.closest('[data-card]')!.classList.toggle('is-draped', draped);
    button.setAttribute('aria-pressed', String(draped));
    $('span', button)!.textContent = draped ? 'Draped' : 'Folded';
  };
  const photoButton = (target: EventTarget | null) => {
    const link = phone.matches && (target as HTMLElement).closest('[data-card] .photo > a');
    return link ? $('[data-fold]', link.parentElement!) : null;
  };
  document.addEventListener('click', (event) => {
    const onPhoto = photoButton(event.target);
    const button = onPhoto ?? (event.target as HTMLElement).closest<HTMLElement>('[data-fold]');
    if (!button) return;
    if (onPhoto) event.preventDefault();
    set(button, button.getAttribute('aria-pressed') !== 'true');
  });
  let start: { x: number; y: number; button: HTMLElement } | undefined;
  document.addEventListener('touchstart', (e) => {
    const button = e.touches.length === 1 && !(e.target as HTMLElement).closest('.swipe-row') && photoButton(e.target);
    start = button ? { x: e.touches[0].clientX, y: e.touches[0].clientY, button } : undefined;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.y) * 1.3) set(start.button, dx < 0);
  }, { passive: true });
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
initSwipeRows();
initFoldSwitch();
initRails();
document.documentElement.dataset.ready = '';
