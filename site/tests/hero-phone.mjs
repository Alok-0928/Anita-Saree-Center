/* The hero on phones. Usage: BASE_URL=http://localhost:4325 node tests/hero-phone.mjs */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { devices } from 'playwright-core';
import { base, finger, launch, watch } from './browser.mjs';

const out = fileURLToPath(new URL('../../screenshots/phone/', import.meta.url));
mkdirSync(out, { recursive: true });
const browser = await launch();
const problems = [];
// Where the faces are in the photos, as parts of its width: [left, right] of all faces together.
const faces = [[0.487, 0.774], null, [0.525, 0.818]];

async function run(device) {
  const { defaultBrowserType, ...options } = devices[device];
  const context = await browser.newContext(options);
  const page = await context.newPage();
  watch(page, problems);
  const cdp = await context.newCDPSession(page);
  const id = device.replace(' ', '-').toLowerCase();
  const check = (ok, text) => ok || problems.push(`${device}: ${text}`);
  await page.goto(base, { waitUntil: 'load', timeout: 30000 });
  const at = () => page.evaluate(() => [...document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('is-on')));
  const wide = page.viewportSize().width;

  for (let i = 0; i < 3; i++) {
    await page.locator(`[data-dot="${i}"]`).dispatchEvent('click');
    await page.waitForTimeout(3700); // end of the zoom: the tightest crop
    const m = await page.evaluate(() => {
      const s = document.querySelector('.slide.is-on'), box = s.querySelector('.pic').getBoundingClientRect(), img = s.querySelector('img'), c = getComputedStyle(img), z = new DOMMatrix(c.transform).a;
      const full = (box.height * 1983) / 793, x = (full - box.width) * (parseFloat(c.objectPosition) / 100);
      const cut = (box.width * (1 - 1 / z)) / 2; // hidden at each side by the zoom
      const text = [...s.querySelectorAll('.title, .lead, .btn, .text-link')].map((e) => e.getBoundingClientRect());
      const dots = [...document.querySelectorAll('.hero [data-dot] i')].map((d) => d.getBoundingClientRect());
      const hero = document.querySelector('.hero').getBoundingClientRect(), next = document.querySelector('.hero').nextElementSibling.getBoundingClientRect();
      return {
        ratio: box.width / box.height, share: box.height / innerHeight, zoom: z, window: [(x + cut) / full, (x + box.width - cut) / full], posY: c.objectPosition.split(' ')[1], origin: c.transformOrigin, img: img.currentSrc.split('/').pop(), natural: img.naturalWidth,
        textLeft: Math.min(...text.map((t) => t.left)), textRight: Math.max(...text.map((t) => t.right)), textTop: (text[0].top - box.top) / box.height, textBottom: Math.max(...text.map((t) => t.bottom)),
        dots: dots.map((d) => `${d.width}x${d.height}`), dotsTop: dots[0].top, dotsBottom: box.bottom - dots[0].bottom, middle: (dots[0].left + dots[2].right) / 2, below: next.top - box.bottom, heroExtra: hero.bottom - box.bottom,
        shown: ['.pause', '.bar'].filter((x) => document.querySelector('.hero ' + x).checkVisibility({ opacityProperty: true })), overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    console.log(`${device} slide ${i + 1}: photo ${(m.share * 100).toFixed(0)}% of the screen, shows ${m.window.map((w) => (w * 100).toFixed(1)).join('-')}% of the photo's width, text starts at ${(m.textTop * 100).toFixed(0)}%, file ${m.natural}px`);
    check(Math.abs(m.ratio - 0.8) < 0.005, `slide ${i + 1} ratio ${m.ratio}`);
    check(m.posY === '0%' && m.origin.endsWith(' 0px'), `slide ${i + 1} not held at the top`);
    check(m.zoom <= 1.0301, `zoom ${m.zoom}`);
    if (faces[i]) check(m.window[0] <= faces[i][0] && m.window[1] >= faces[i][1], `slide ${i + 1} cuts a face: shows ${m.window}`);
    check(m.textLeft >= 19.9 && m.textRight <= wide - 19.9, `text margins ${m.textLeft} ${wide - m.textRight}`);
    check(m.textBottom < m.dotsTop, 'text runs into the dots');
    check(m.dots.filter((d) => d === '18x6').length === 1 && m.dots.filter((d) => d === '6x6').length === 2, `dots ${m.dots}`);
    check(Math.abs(m.middle - wide / 2) < 7, `dots off centre: ${m.middle}`);
    check(!m.shown.length, `still visible: ${m.shown}`);
    check(m.below < 0.5 && m.heroExtra < 0.5, `gap below: ${m.below} ${m.heroExtra}`);
    check(m.overflow <= 0, `page ${m.overflow}px too wide`);
    await page.screenshot({ path: `${out}hero-phone-${id}-slide-${i + 1}.jpg`, type: 'jpeg', quality: 88 });
  }

  /* swipe */
  const box = await page.locator('.hero').boundingBox();
  const swipe = (dx, dy = 0) => finger(page, cdp, dx > 0 ? 90 : wide - 90, box.y + 150, dx, dy);
  await page.locator('[data-dot="0"]').dispatchEvent('click');
  await page.waitForTimeout(800);
  for (const [dx, want] of [[-180, 1], [-180, 2], [-180, 0], [180, 2], [180, 1], [30, 1]]) {
    await swipe(dx);
    await page.waitForTimeout(500);
    check((await at()) === want, `swipe ${dx}: on slide ${(await at()) + 1}, not ${want + 1}`);
    const left = await page.evaluate(() => [...document.querySelectorAll('.slide')].filter((s) => s.style.transform || s.classList.contains('is-next')).length + (document.querySelector('.hero').className.match(/is-(dragging|snapping|touched|next)/g)?.length ?? 0));
    check(!left, `swipe ${dx} left something behind`);
    check((await page.evaluate(() => [...document.querySelectorAll('.slide')].filter((s) => getComputedStyle(s).opacity !== '0').length)) === 1, `swipe ${dx}: more than one slide showing`);
  }
  check((await page.evaluate(() => scrollY)) === 0, 'sideways swipe moved the page');

  /* finger down: waits. Finger up: goes on. */
  await page.locator('[data-dot="0"]').dispatchEvent('click');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: box.y + 100 }] });
  await page.waitForTimeout(5000);
  check((await at()) === 0, 'slider moved on under the finger');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(4600);
  check((await at()) === 1, `autoplay did not go on: slide ${(await at()) + 1}`);
  /* half way through a swipe */
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 320, y: box.y + 150 }] });
  for (let x = 310; x >= 150; x -= 20) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: box.y + 150 }] });
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}hero-phone-${id}-swiping.jpg`, type: 'jpeg', quality: 85 });
  check((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'page too wide while swiping');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(500);
  /* up and down still scrolls the page */
  await swipe(0, -110);
  await page.waitForTimeout(500);
  check((await page.evaluate(() => scrollY)) > 60, 'swipe up over the hero does not scroll the page');
  await context.close();
}
await Promise.all(['iPhone 13', 'Pixel 7'].map(run));
await browser.close();
console.log(problems.length ? [...new Set(problems)].join('\n') : 'hero on phones: all checks passed');
process.exitCode = problems.length ? 1 : 0;
