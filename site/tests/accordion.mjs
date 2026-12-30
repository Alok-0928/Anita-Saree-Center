/* Product page accordions: opening one must not move or cut anything.
   Usage: BASE_URL=http://localhost:4325 node tests/accordion.mjs [before|after]   (the word names the screenshots) */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { base, launch, watch } from './browser.mjs';

const tag = process.argv[2];
const out = fileURLToPath(new URL('../../screenshots/', import.meta.url));
const browser = await launch();
const problems = [];
const report = [];

async function run(width, height, path, at = 0.45) {
  const phone = width < 1000;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: width < 600, deviceScaleFactor: 1 });
  const page = await context.newPage();
  watch(page, problems);
  await page.goto(base + path, { waitUntil: 'load', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  const count = await page.locator('.buy .accordion').count();
  const lefts = new Set();
  const say = (text) => problems.push(`${width} ${path}: ${text}`);
  for (let i = 0; i < count; i++) {
    const row = page.locator('.buy .accordion').nth(i);
    await row.locator('summary').evaluate((el, f) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * f, behavior: 'instant' }), at);
    await page.waitForTimeout(500); // sticky bar slides in
    for (let click = 0; click < 2; click++) {
      const found = await page.evaluate(async (n) => {
        const $ = (s) => document.querySelector(s);
        const item = document.querySelectorAll('.buy .accordion')[n];
        const read = () => [$('.gallery'), $('.stage'), $('.buy'), item.querySelector('summary')].map((el) => { const r = el.getBoundingClientRect(); return `${r.left}/${r.width}/${Math.round(r.top)}`; }).join(' ');
        const seen = new Set([read()]);
        item.querySelector('summary').click();
        const end = performance.now() + 600;
        while (performance.now() < end) { await new Promise(requestAnimationFrame); seen.add(read()); }
        const bad = [];
        if (seen.size > 1) bad.push(`moved: ${[...seen].slice(0, 4).join('  ->  ')}`);
        const wide = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > wide || document.body.scrollWidth > document.body.clientWidth) bad.push('wider than the screen');
        const buy = $('.buy').getBoundingClientRect();
        for (const el of $('.buy').querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          if (r.width && el.checkVisibility() && !el.closest('.sr-only') && (r.right > buy.right + 0.5 || r.left < buy.left - 0.5)) bad.push(`outside its column: ${el.tagName}.${el.className} by ${(r.right - buy.right).toFixed(1)}`);
        }
        const text = document.createRange();
        text.selectNodeContents(item);
        const chat = $('.whatsapp').getBoundingClientRect();
        const hit = $('.whatsapp').checkVisibility({ opacityProperty: true, visibilityProperty: true }) && [...text.getClientRects()].some((r) => r.right > chat.left && r.left < chat.right && r.bottom > chat.top && r.top < chat.bottom);
        const bar = $('[data-sticky].is-on .btn')?.getBoundingClientRect();
        if (bar && bar.right > wide - 8) bad.push(`sticky button too near the edge: ${bar.right} of ${wide}`);
        if (bar && chat.left < bar.right) bad.push('WhatsApp button overlaps the add button');
        return { bad, hit, left: $('.gallery').getBoundingClientRect().left, open: item.open };
      }, i);
      found.bad.forEach(say);
      lefts.add(found.left);
      if (found.hit) say('WhatsApp button covers accordion text');
      if (tag && at === 0.45 && path.includes('peach') && i === 1) await page.screenshot({ path: `${out}${phone && width < 600 ? 'phone' : 'desktop'}/accordion-${tag}-${width}-${found.open ? 'open' : 'closed'}.jpg`, type: 'jpeg', quality: 85 });
    }
  }
  report.push(`${width} ${path}: ${count} accordions, gallery left = ${[...lefts].join(', ')}`);
  /* scroll the whole page: the button never sits on the text column */
  const covered = await page.evaluate(async () => {
    const chat = document.querySelector('.whatsapp');
    const spots = [];
    for (let y = 0; y < document.querySelector('.buy').getBoundingClientRect().bottom + scrollY; y += 160) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 480));
      if (!chat.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const c = chat.getBoundingClientRect(), b = document.querySelector('.buy').getBoundingClientRect(), bar = document.querySelector('[data-sticky].is-on');
      if (!bar && b.right > c.left && b.bottom > c.top && b.top < c.bottom) spots.push(y);
    }
    return spots;
  });
  if (covered.length) say(`WhatsApp button covers the text column at scroll ${covered}`);
  await context.close();
}
for (const f of ['desktop', 'phone']) mkdirSync(out + f, { recursive: true });
const sizes = [[1440, 900], [1024, 768], [768, 1024], [390, 844]];
const [peach, lavender] = ['/sarees/peach-pink-shaded-zari-georgette', '/sarees/lavender-stone-work-crush-chiffon'];
await Promise.all(sizes.map(([w, h]) => run(w, h, peach)));
await Promise.all([...sizes.map(([w, h]) => run(w, h, lavender, 0.2)), run(1920, 1080, peach, 0.8)]);
await browser.close();
console.log(report.sort().join('\n'));
console.log(problems.length ? [...new Set(problems)].join('\n') : 'accordion: all checks passed');
process.exitCode = problems.length ? 1 : 0;
