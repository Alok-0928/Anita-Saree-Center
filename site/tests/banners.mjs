/* Hero slides and the Festive Edit banner: whole photo, text in place, no gap.
   Usage: BASE_URL=http://localhost:4325 node tests/banners.mjs [before|after]   (the word names the screenshots) */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { base, launch, watch } from './browser.mjs';

const tag = process.argv[2];
const out = fileURLToPath(new URL('../../screenshots/', import.meta.url));
for (const f of ['desktop', 'phone']) mkdirSync(out + f, { recursive: true });
const browser = await launch();
const problems = [];
const lines = [];

/** Numbers for one banner. `cut` is how much of the photo's height is hidden above the box. */
const measure = (page, box, img, heading) =>
  page.evaluate(([b, i, h]) => {
    const el = document.querySelector(i), s = getComputedStyle(el), B = document.querySelector(b).getBoundingClientRect(), I = el.getBoundingClientRect(), H = document.querySelector(h).getBoundingClientRect();
    const m = new DOMMatrix(s.transform), W = el.offsetWidth, HH = el.offsetHeight, scale = Math.max(W / 1983, HH / 793) * m.a;
    const [px, py] = s.objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const hidden = (HH * m.a - 793 * scale) * py; // negative: part of the photo above the img box
    const top = I.top + hidden;
    const left = I.left + (W * m.a - 1983 * scale) * px;
    const crop = { top: Math.max(0, B.top - top) / (793 * scale), left: Math.max(0, B.left - left) / (1983 * scale), right: Math.max(0, left + 1983 * scale - B.right) / (1983 * scale), bottom: Math.max(0, top + 793 * scale - B.bottom) / (793 * scale) };
    const wrap = parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingLeft);
    return {
      box: `${B.width.toFixed(1)}x${B.height.toFixed(1)}`, ratio: +(B.width / B.height).toFixed(4), natural: `${el.naturalWidth}x${el.naturalHeight}`, fit: `${s.objectFit} ${s.objectPosition}`, transform: s.transform, origin: s.transformOrigin,
      crop: Object.fromEntries(Object.entries(crop).map(([k, v]) => [k, `${(v * 100).toFixed(1)}%`])), topCrop: crop.top, headingLeft: +H.left.toFixed(1), headingRight: +H.right.toFixed(1), headingTop: H.top, boxBottom: B.bottom, wrap,
      scrolledInside: [...document.querySelectorAll('.fest, .fest *, .hero, .hero *')].filter((e) => e.scrollLeft || e.scrollTop).map((e) => `${e.className} ${e.scrollLeft},${e.scrollTop}`),
      page: `${document.documentElement.scrollWidth}/${innerWidth}`,
    };
  }, [box, img, heading]);

async function run(width, height) {
  const phone = width < 768;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1 });
  const page = await context.newPage();
  watch(page, problems);
  await page.goto(base, { waitUntil: 'load', timeout: 30000 });
  const folder = `${out}${phone ? 'phone' : 'desktop'}/`;
  const log = (what, m) => lines.push(`${width} ${what}: ${JSON.stringify(m)}`);
  const check = (what, m, topLimit) => {
    const bad = (t) => problems.push(`${width} ${what}: ${t}`);
    const tall = phone && what.startsWith('hero'); // phones: 4:5 with the words on the photo, see hero-phone.mjs
    if (Math.abs(m.ratio - (tall ? 0.8 : 1983 / 793)) > 0.01) bad(`ratio ${m.ratio}`);
    if (m.topCrop > topLimit) bad(`${(m.topCrop * 100).toFixed(1)}% of the photo cut at the top`);
    if (m.headingLeft < m.wrap - 0.5) bad(`heading starts at ${m.headingLeft}`);
    if (phone && !tall && m.headingTop < m.boxBottom) bad('text is over the photo');
    if (m.scrolledInside.length) bad(`scrolled inside: ${m.scrolledInside}`);
    if (document_wide(m.page)) bad(`page width ${m.page}`);
  };
  await page.waitForTimeout(500);
  for (let i = 0; i < 3; i++) {
    await page.locator(`[data-dot="${i}"]`).dispatchEvent('click');
    await page.waitForTimeout(3800); // end of the zoom: the worst moment for a crop
    const m = await measure(page, '.slide.is-on .pic', '.slide.is-on img', '.slide.is-on .title');
    const gap = await page.evaluate(() => { const h = document.querySelector('.site-header'); return document.querySelector('.hero').getBoundingClientRect().top - h.getBoundingClientRect().bottom - new DOMMatrix(getComputedStyle(h, '::before').transform).f; });
    log(`hero slide ${i + 1}`, { ...m, gapAbove: gap });
    check(`hero slide ${i + 1}`, m, 0.001);
    if (gap > 0.5) problems.push(`${width} hero: ${gap}px gap above`);
    if (tag) await page.screenshot({ path: `${folder}banner-${tag}-${width}-hero-${i + 1}.jpg`, type: 'jpeg', quality: 85 });
  }
  /* Festive Edit at three places on the screen */
  for (const at of ['start', 'center', 'end']) {
    await page.evaluate((b) => document.querySelector('.fest').scrollIntoView({ block: b, behavior: 'instant' }), at);
    await page.waitForTimeout(500);
    const m = await measure(page, '.fest .pic', '.fest img', '#fest-title');
    log(`festive ${at}`, m);
    check(`festive ${at}`, m, 0.001);
    const above = await page.evaluate(() => { const f = document.querySelector('.fest'); let e = f.previousElementSibling; while (!e.offsetHeight) e = e.previousElementSibling; return f.getBoundingClientRect().top - e.getBoundingClientRect().bottom; });
    if (above > 0.5) problems.push(`${width} festive: ${above}px empty above`);
    if (tag && at === 'center') await page.screenshot({ path: `${folder}banner-${tag}-${width}-festive.jpg`, type: 'jpeg', quality: 85 });
  }
  /* tabbing to the button, or finding text in the page, must not push the banner sideways */
  await page.locator('.fest a').focus();
  await page.evaluate(() => { const f = document.querySelector('.fest'); f.scrollLeft = 400; f.scrollTop = 200; const p = f.querySelector('.pic'); p.scrollLeft = 400; p.scrollTop = 200; });
  const m = await measure(page, '.fest .pic', '.fest img', '#fest-title');
  if (m.scrolledInside.length) problems.push(`${width} festive: can be scrolled inside: ${m.scrolledInside}`);
  await context.close();
}
const document_wide = (text) => { const [a, b] = text.split('/').map(Number); return a > b; };
await Promise.all([run(1323, 800), run(1440, 900), run(1024, 768), run(768, 1024), run(390, 844)]);
await browser.close();
console.log(lines.sort().join('\n'));
console.log(problems.length ? [...new Set(problems)].join('\n') : 'banners: all checks passed');
process.exitCode = problems.length ? 1 : 0;
