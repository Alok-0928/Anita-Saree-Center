/* Swipe rows on phones, with real touch gestures. Usage: BASE_URL=http://localhost:4325 node tests/swipe.mjs */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { devices } from 'playwright-core';
import { base, finger, launch, watch } from './browser.mjs';

const out = fileURLToPath(new URL('../../screenshots/phone/', import.meta.url));
mkdirSync(out, { recursive: true });
const browser = await launch();
const problems = [];
const rows = { collections: ['/', '.collections'], 'new-arrivals': ['/', '[data-rail] .swipe-row'], occasions: ['/', '.occasions'], recent: ['/sarees/peach-pink-shaded-zari-georgette', '[data-recent] .swipe-row'] };

async function run(device, only) {
  const { defaultBrowserType, ...options } = devices[device];
  const context = await browser.newContext(options);
  context.setDefaultNavigationTimeout(30000);
  await context.addInitScript(() => localStorage.setItem('asc-recent', '["02","08","11","09","05"]'));
  const page = await context.newPage();
  watch(page, problems);
  const cdp = await context.newCDPSession(page);
  const id = device.replace(' ', '-').toLowerCase();
  for (const name of only) {
    const [path, selector] = rows[name];
    const check = (ok, text) => ok || problems.push(`${device} ${name}: ${text}`);
    await page.goto(base + path, { waitUntil: 'load' });
    await page.locator(selector).waitFor();
    await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), selector);
    await page.waitForTimeout(1500);
    const state = () =>
      page.evaluate((s) => {
        const row = document.querySelector(s);
        const cards = [...row.children].map((c) => c.getBoundingClientRect());
        const gutter = parseFloat(getComputedStyle(row).paddingLeft);
        const current = cards.findIndex((c) => c.left > gutter - 2);
        const before = cards[current - 1];
        return {
          left: row.scrollLeft, top: row.scrollTop, page: scrollY, gutter, current, count: cards.length,
          offset: cards[current].left - gutter, sliver: before ? Math.max(0, before.right) : 0,
          width: cards[0].width, peek: innerWidth - (cards[current + 1]?.left ?? innerWidth), height: Math.max(...cards.map((c) => c.height)) / innerHeight,
          inner: row.scrollHeight - row.clientHeight, wide: document.documentElement.scrollWidth - innerWidth,
          atEnd: row.scrollLeft + row.clientWidth >= row.scrollWidth - 2, text: row.nextElementSibling.textContent,
        };
      }, selector);
    const swipe = async (dx, dy) => {
      const box = await page.locator(selector).boundingBox();
      const y = Math.round(Math.min(Math.max(box.y + box.height / 2, 120), page.viewportSize().height - 120));
      // Every frame: does the row itself or the page move the wrong way?
      await page.evaluate((s) => {
        window.track = { rowTop: 0, page: scrollY, drift: 0, on: true };
        const f = () => { track.rowTop = Math.max(track.rowTop, Math.abs(document.querySelector(s).scrollTop)); track.drift = Math.max(track.drift, Math.abs(scrollY - track.page)); if (track.on) requestAnimationFrame(f); };
        f();
      }, selector);
      await finger(page, cdp, dx > 0 ? 80 : page.viewportSize().width - 90, dy < 0 ? y + 60 : y, dx, dy);
      await page.waitForTimeout(700);
      return page.evaluate(() => ((track.on = false), track));
    };

    const first = await state();
    const big = name !== 'recent';
    check(Math.abs(first.offset) < 1, `first card is ${first.offset}px off the page margin`);
    check(first.inner <= 0, `row can scroll ${first.inner}px up and down inside`);
    check(first.wide <= 0, `page is ${first.wide}px too wide`);
    if (big) {
      check(first.peek / options.viewport.width > 0.11 && first.peek / options.viewport.width < 0.17, `next card peeks ${((first.peek / options.viewport.width) * 100).toFixed(1)}%`);
      check(first.height <= 0.76, `card is ${(first.height * 100).toFixed(0)}% of the screen`);
    }
    await page.screenshot({ path: `${out}swipe-${name}-${id}.jpg`, type: 'jpeg', quality: 85 });
    const seen = [];
    for (let i = 1; i < first.count; i++) {
      const moved = await swipe(-first.width * (big ? 0.6 : 0.9), 0);
      const now = await state();
      seen.push(now.current + 1);
      check(moved.rowTop === 0 && moved.drift === 0, `sideways swipe moved up/down (row ${moved.rowTop}, page ${moved.drift})`);
      if (big || !now.atEnd) {
        check(Math.abs(now.offset) < 1, `card ${now.current + 1} stops ${now.offset.toFixed(1)}px off`);
        check(now.sliver < 0.5, `${now.sliver.toFixed(1)}px of the card before shows`);
        check(now.text === `${now.current + 1} / ${now.count}`, `counter says ${now.text} on card ${now.current + 1}`);
      }
      if (i === 1) await page.screenshot({ path: `${out}swipe-${name}-${id}-next.jpg`, type: 'jpeg', quality: 85 });
      if (now.atEnd) break;
    }
    check((await state()).atEnd, 'never reached the last card');
    await swipe(first.width * 0.6, 0);
    check((await state()).left < first.width * first.count, 'does not swipe back');
    const start = await state();
    await swipe(0, -200);
    const up = await state();
    check(up.page - start.page > 150 && up.left === start.left && up.top === 0, `swipe up over the row: page moved ${up.page - start.page}`);
    await swipe(0, 200);
    const down = await state();
    check(up.page - down.page > 150, `swipe down over the row: page moved ${down.page - up.page}`);
    console.log(`${device} ${name}: card ${first.width.toFixed(0)}px, ${(first.height * 100).toFixed(0)}% high, peek ${first.peek.toFixed(0)}px, cards visited ${seen}`);
  }
  if (only.includes('collections')) {
    /* whole page: the button never covers a card, the page never moves sideways */
    await page.goto(base, { waitUntil: 'load' });
    const bad = await page.evaluate(async () => {
      const found = [];
      const chat = document.querySelector('.whatsapp');
      for (let y = 0; y < document.body.scrollHeight - innerHeight; y += 170) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 650));
        if (scrollX || document.documentElement.scrollWidth > innerWidth) found.push(`page moves sideways at ${y}`);
        if (!chat.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const c = chat.getBoundingClientRect();
        for (const row of document.querySelectorAll('.swipe-row')) { const r = row.getBoundingClientRect(); if (r.bottom > c.top && r.top < c.bottom) found.push(`WhatsApp button over ${row.className} at ${y}`); }
      }
      return found;
    });
    problems.push(...bad.map((b) => `${device}: ${b}`));
  }
  await context.close();
}
await Promise.all(['iPhone 13', 'Pixel 7'].flatMap((d) => [run(d, ['collections', 'recent']), run(d, ['new-arrivals', 'occasions'])]));
await browser.close();
console.log(problems.length ? [...new Set(problems)].join('\n') : 'swipe: all checks passed');
process.exitCode = problems.length ? 1 : 0;
