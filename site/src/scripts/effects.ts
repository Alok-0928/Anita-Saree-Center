/* Home page effects that follow the scroll or the mouse. Each does its work only while its section is on screen. */
import { $, $$, motionOk } from './dom';

/** Calls `draw` at most once per frame while `el` is on screen. */
function whileVisible(el: Element, draw: () => void) {
  let frame = 0;
  const ask = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      draw();
    });
  };
  new IntersectionObserver(([entry]) => {
    const change = entry.isIntersecting ? addEventListener : removeEventListener;
    change('scroll', ask, { passive: true } as AddEventListenerOptions);
    change('resize', ask);
    ask();
  }).observe(el);
}

if (motionOk()) {
  /* The details: which third of the section are we in? */
  const story = $('[data-story]');
  if (story) {
    const points = $$('li', story);
    whileVisible(story, () => {
      const box = story.getBoundingClientRect();
      const room = box.height - innerHeight;
      const at = room > 0 ? Math.min(0.999, Math.max(0, -box.top / room)) : 0;
      points.forEach((p, i) => p.classList.toggle('is-active', i === Math.floor(at * points.length)));
    });
  }

  /* Festive banner: from -13% to -1% of the photo as it crosses the screen. */
  $$('[data-parallax]').forEach((el) =>
    whileVisible(el, () => {
      const box = el.getBoundingClientRect();
      const at = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
      el.style.setProperty('--shift', `${(-13 + 12 * at).toFixed(2)}%`);
    }),
  );

  /* Occasion tiles: the photo leans up to 8px towards the mouse. */
  if (matchMedia('(hover: hover)').matches)
    $$('[data-lean]').forEach((el) => {
      let frame = 0;
      const lean = (x: number, y: number) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          el.style.setProperty('--x', `${x.toFixed(1)}px`);
          el.style.setProperty('--y', `${y.toFixed(1)}px`);
        });
      };
      el.addEventListener('pointermove', (e) => {
        const box = el.getBoundingClientRect();
        lean(((e.clientX - box.left) / box.width - 0.5) * 16, ((e.clientY - box.top) / box.height - 0.5) * 16);
      });
      el.addEventListener('pointerleave', () => lean(0, 0));
    });
}

const band = $('[data-band]');
$('[data-band-pause]')?.addEventListener('click', (e) => {
  const paused = band!.classList.toggle('is-paused');
  (e.currentTarget as HTMLElement).setAttribute('aria-label', paused ? 'Play moving photos' : 'Pause moving photos');
});
