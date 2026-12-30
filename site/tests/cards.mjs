/* Product cards on phones. Usage: BASE_URL=http://localhost:4325 node tests/cards.mjs */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { devices } from 'playwright-core';
import { base, finger, launch, watch } from './browser.mjs';

const out = fileURLToPath(new URL('../../screenshots/phone/', import.meta.url));
mkdirSync(out, { recursive: true });
const browser = await launch();
const problems = [];
const grids = { bestsellers: ['/', '.best'], shop: ['/shop', '[data-grid]'], collection: ['/collections/shringar-stone', '[data-grid]'], related: ['/sarees/peach-pink-shaded-zari-georgette', '.also .saree-grid'], 'new-arrivals': ['/', '[data-rail] .swipe-row'] };

async function run(device, only) {
  const { defaultBrowserType, ...options } = devices[device];
  const context = await browser.newContext(options);
  context.setDefaultNavigationTimeout(30000);
  const page = await context.newPage();
  watch(page, problems);
  const cdp = await context.newCDPSession(page);
  const id = device.replace(' ', '-').toLowerCase();
  for (const name of only) {
    const [path, selector] = grids[name];
    const check = (ok, text) => ok || problems.push(`${device} ${name}: ${text}`);
    await page.goto(base + path, { waitUntil: 'load' });
    await page.evaluate((s) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }), selector);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}cards-${name}-${id}.jpg`, type: 'jpeg', quality: 85 });
    const found = await page.evaluate((s) => {
      const bad = [];
      const grid = document.querySelector(s);
      const near = (a, b) => Math.abs(a - b) < 1;
      const cards = [...grid.querySelectorAll('[data-card]')].filter((c) => c.checkVisibility());
      const facts = cards.map((card) => {
        const q = (x) => card.querySelector(x);
        const box = (x) => q(x).getBoundingClientRect();
        const photo = box('.photo'), off = box('.tag--off'), heart = box('.heart'), dots = [...card.querySelectorAll('.fold i')].map((d) => d.getBoundingClientRect());
        const title = card.querySelector('h3 a').textContent;
        if (!near(photo.width / photo.height * 100, 75)) bad.push(`${title}: photo ratio ${(photo.width / photo.height).toFixed(2)}`);
        // what covers the photo?
        const covered = [...q('.photo').children].filter((e) => e.tagName !== 'A' && e.checkVisibility()).flatMap((e) => (e.matches('.tags') ? [...e.children] : [e])).filter((e) => e.checkVisibility()).map((e) => e.className);
        if (covered.length !== 3) bad.push(`${title}: on the photo: ${covered}`);
        if (!near(heart.width, 32) || off.height > 24) bad.push(`${title}: heart ${heart.width}, badge ${off.height}`);
        if (dots.length !== 2 || !near((dots[0].left + dots[1].right) / 2, photo.left + photo.width / 2) || !near(dots[0].width, 8) || dots[0].bottom > photo.bottom) bad.push(`${title}: dots`);
        const img = q('.photo img');
        if (!img.getAttribute('width') || getComputedStyle(img).objectPosition !== '50% 0%') bad.push(`${title}: image setup`);
        const size = (x) => parseFloat(getComputedStyle(q(x)).fontSize);
        if ([size('h3'), size('.kind'), size('.price b'), size('.price s'), size('.price em')].join() !== '15,12,16,13,12') bad.push(`${title}: text sizes`);
        const add = box('.add');
        if (!near(add.height, 40)) bad.push(`${title}: add button ${add.height}px`);
        const price = box('.price');
        if (price.right > add.left && price.bottom > add.top && price.top < add.bottom && !card.classList.contains('is-out')) bad.push(`${title}: price runs into the button`);
        if (card.scrollWidth > card.clientWidth) bad.push(`${title}: too wide`);
        const r = card.getBoundingClientRect();
        return { left: r.left, top: r.top, height: r.height, bottom: price.bottom, right: r.right };
      });
      if (!grid.classList.contains('swipe-row')) {
        if (getComputedStyle(grid).gridTemplateColumns.split(' ').length !== 2) bad.push('not two columns');
        if (!near(facts[0].left, 16) || !near(facts[1].right, innerWidth - 16) || !near(facts[1].left - facts[0].right, 12)) bad.push(`margins ${facts[0].left} ${facts[1].left - facts[0].right} ${innerWidth - facts[1].right}`);
        for (let i = 1; i < facts.length; i += 2) if (!near(facts[i].height, facts[i - 1].height) || !near(facts[i].bottom, facts[i - 1].bottom)) bad.push(`row ${(i + 1) / 2} not level`);
      }
      if (document.documentElement.scrollWidth > innerWidth) bad.push('page too wide');
      return bad;
    }, selector);
    found.forEach((f) => check(false, f));

    /* switch the photo */
    const card = page.locator(`${selector} [data-card]:visible`).first();
    const draped = () => card.evaluate((c) => getComputedStyle(c.querySelector('.worn')).opacity === '1');
    const expect = async (want, how) => { await page.waitForTimeout(750); check((await draped()) === want, how); };
    const url = page.url();
    await card.locator('.photo > a').tap();
    await expect(true, 'tap on the photo did not show the draped saree');
    if (name === 'bestsellers' || name === 'new-arrivals') await page.screenshot({ path: `${out}cards-${name}-${id}-draped.jpg`, type: 'jpeg', quality: 85 });
    await card.locator('[data-fold]').tap();
    await expect(false, 'tap on the dots did not go back');
    const box = await card.locator('.photo').boundingBox();
    const swipe = (dx) => finger(page, cdp, box.x + box.width / 2 - dx / 2, box.y + box.height / 2, dx, 0);
    if (name !== 'new-arrivals') {
      await swipe(-90);
      await expect(true, 'swipe left did not show the draped saree');
      await swipe(90);
      await expect(false, 'swipe right did not go back');
    } else {
      const before = await page.evaluate((s) => document.querySelector(s).scrollLeft, selector);
      await swipe(-180);
      await page.waitForTimeout(700);
      check((await page.evaluate((s) => document.querySelector(s).scrollLeft, selector)) > before + 100, 'swipe on a photo does not move the row');
    }
    check(page.url() === url, `left the page: ${page.url()}`);
    /* the button never covers a price */
    const over = await page.evaluate(async () => {
      const chat = document.querySelector('.whatsapp'), hits = [];
      for (let y = 0; y < Math.min(document.body.scrollHeight, 6500); y += 330) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 650));
        if (document.querySelector('[data-sticky].is-on') || !chat.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const c = chat.getBoundingClientRect();
        if ([...document.querySelectorAll('[data-card] .info')].some((i) => { const r = i.getBoundingClientRect(); return r.width && r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right; })) hits.push(y);
      }
      return hits;
    });
    const hidden = await page.evaluate(() => { const c = document.querySelector('.whatsapp').getBoundingClientRect(), bar = [...document.querySelectorAll('body *')].find((e) => getComputedStyle(e).position === 'fixed' && e.checkVisibility({ visibilityProperty: true }) && !e.closest('dialog, .whatsapp, [data-sticky]') && e.getBoundingClientRect().height > 40 && e.getBoundingClientRect().top < c.bottom && e.getBoundingClientRect().bottom > c.top); return bar?.className; });
    check(!hidden, `WhatsApp button overlaps the bar ${hidden}`);
    check(!over.length, `WhatsApp button over a card text at ${over}`);
  }
  if (only.includes('shop')) {
    await page.goto(`${base}/shop`, { waitUntil: 'load' });
    await page.locator('[data-card]:visible .add').first().tap();
    await page.waitForTimeout(1200);
    const n = await page.locator('[data-count="bag"]').first().textContent();
    if (n !== '1') problems.push(`${device}: bag count ${n} after adding`);
  }
  await context.close();
}
await Promise.all(['iPhone 13', 'Pixel 7'].flatMap((d) => [run(d, ['bestsellers', 'shop']), run(d, ['new-arrivals', 'related', 'collection'])]));
await browser.close();
console.log(problems.length ? [...new Set(problems)].join('\n') : 'cards: all checks passed');
process.exitCode = problems.length ? 1 : 0;
