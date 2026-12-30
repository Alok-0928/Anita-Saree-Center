import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

type Target = string | Element;

let lenis: Lenis | undefined;
let resizeWatch: ResizeObserver | undefined;
let started = false;

export const motionAllowed = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

const each = (target: Target, run: (el: HTMLElement) => void) => {
  const list = typeof target === 'string' ? document.querySelectorAll(target) : [target];
  list.forEach((el) => run(el as HTMLElement));
};

/** Slow fade and rise when the element scrolls into view. Optional delay in seconds: data-reveal="0.2" */
export function reveal(target: Target = '[data-reveal]') {
  if (!motionAllowed()) return;
  each(target, (el) =>
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        delay: Number(el.dataset.reveal) || 0,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      },
    ),
  );
}

/** Raises an arch into view while its image settles into place. */
export function archReveal(target: Target = '[data-arch-reveal]') {
  if (!motionAllowed()) return;
  each(target, (el) => {
    const image = el.querySelector('.media > *');
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
    timeline.set(el, { visibility: 'visible' }).fromTo(
      el.querySelector('.arch'),
      { opacity: 0, y: 48 },
      { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' },
    );
    if (image) {
      timeline.fromTo(image, { scale: 1.3 }, { scale: 1, duration: 1.2, ease: 'power3.out' }, '<');
    }
  });
}

/** Gentle vertical drift. Strength in percent: data-parallax="6" */
export function parallax(target: Target = '[data-parallax]') {
  if (!motionAllowed()) return;
  each(target, (el) => {
    const shift = Number(el.dataset.parallax) || 6;
    gsap.fromTo(
      el,
      { yPercent: -shift / 2 },
      {
        yPercent: shift / 2,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('.arch') ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}

export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();

/** Runs on first load and again after every page transition. */
export function initMotion() {
  if (!motionAllowed()) return;
  document.documentElement.classList.add('motion');

  if (!started) {
    started = true;
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  lenis = new Lenis({ anchors: true });
  lenis.on('scroll', ScrollTrigger.update);

  reveal();
  archReveal();
  parallax();

  // Accordions and filters change the page height, which moves every trigger point.
  let timer: number | undefined;
  resizeWatch = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  });
  resizeWatch.observe(document.body);
  document.documentElement.dataset.motionReady = '';
}

/** Runs before a page transition swaps the document. */
export function destroyMotion() {
  resizeWatch?.disconnect();
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  lenis?.destroy();
  lenis = undefined;
}
