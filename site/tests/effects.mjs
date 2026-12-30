/* Home page effects. Usage: BASE_URL=http://localhost:4325 node tests/effects.mjs [1440 1024 768 390 1440r 390r]   (r = reduced motion) */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { base, launch, watch } from './browser.mjs';

const out = fileURLToPath(new URL('../../screenshots/', import.meta.url));
const browser = await launch();
const problems = [];
const wait = (page, ms) => page.waitForTimeout(ms);
const sections = { hero: '.hero', collections: '.collections', 'new-arrivals': '[data-rail]', occasions: '.occasions', details: '[data-story]', bestsellers: '.best', band: '[data-band]', why: '.why', closer: '.strip', festive: '.fest' };

async function run(width, height, reduced = false) {
  const touch = width < 1000;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  context.setDefaultTimeout(6000);
  context.setDefaultNavigationTimeout(30000);
  const page = await context.newPage();
  const name = `${width}${reduced ? ' reduced' : ''}`;
  const check = (ok, text) => ok || problems.push(`${name}: ${text}`);
  watch(page, problems);
  page.on('request', (r) => /\.(mp4|webm)|\/videos\//.test(r.url()) && problems.push(`${name}: video request ${r.url()}`));
  await page.addInitScript(() => {
    window.shift = 0;
    window.moved = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) { window.shift += e.value; window.moved.push(e.value.toFixed(4) + ' ' + e.sources.map((s) => s.node?.className || s.node?.nodeName).join('|')); } })).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(base, { waitUntil: 'load' });
  const show = async (sel, block = 'center', ms = 1500) => {
    await page.evaluate(([s, b]) => document.querySelector(s).scrollIntoView({ block: b, behavior: 'instant' }), [sel, block]);
    await wait(page, ms);
  };
  const css = (sel, prop, pseudo) => page.evaluate(([s, p, x]) => getComputedStyle(document.querySelector(s), x)[p], [sel, prop, pseudo]);
  const has = (sel) => page.evaluate((s) => !!document.querySelector(s), sel);
  const folder = reduced ? '' : width === 1440 ? 'desktop' : width === 390 ? 'phone' : '';
  if (folder) mkdirSync(out + folder, { recursive: true });
  const snap = (n) => folder && page.screenshot({ path: `${out}${folder}/effect-${n}.jpg`, type: 'jpeg', quality: 82 });

  await wait(page, 1500);
  check(!(await has('video')), 'a video element exists');
  for (const [n, sel] of Object.entries(sections)) {
    await show(sel, n === 'details' ? 'start' : 'center');
    await snap(n);
    const blank = await page.evaluate((s) => [...document.querySelectorAll(s + ' img')].filter((i) => { const r = i.getBoundingClientRect(); return r.right > 5 && r.left < innerWidth - 5 && r.bottom > 5 && r.top < innerHeight - 5 && i.checkVisibility() && !i.naturalWidth; }).length, sel);
    check(!blank, `${n}: ${blank} images not loaded`);
  }
  check((await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, 'horizontal scroll');

  if (reduced) {
    const running = await page.evaluate(() => document.getAnimations().length);
    check(!running, `${running} animations running`);
    check((await css('.collections .arch', 'opacity')) === '1' && (await css('.tile', 'clipPath')) === 'none', 'content hidden');
  } else {
    /* replay */
    for (const sel of ['.collections li', '.occasions li', '.best li', '.why li', '.strip li', '.zari']) {
      await show(sel, 'center', 500);
      check(await has(sel + '.is-in'), `${sel} did not play`);
      await page.evaluate(() => scrollTo({ top: scrollY > 3000 ? 0 : 1e6, behavior: 'instant' }));
      await wait(page, 300);
      check(!(await page.evaluate((s) => document.querySelector(s).classList.contains('is-in'), sel)), `${sel} did not reset`);
      await show(sel, 'center', 500);
      check(await has(sel + '.is-in'), `${sel} did not replay`);
    }
    /* hero */
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    if (!touch) await page.mouse.move(700, height - 2);
    const at = () => page.evaluate(() => [...document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('is-on')));
    await page.locator('[data-dot="0"]').dispatchEvent('click');
    if (!touch) await page.mouse.move(5, 5);
    await wait(page, 7000);
    check((await at()) === 1, `slider at ${await at()} after 7 s`);
    await snap('hero-slide-2');
    /* marquee */
    await show('[data-band]');
    const x = () => css('[data-band] .track', 'transform');
    if (!touch) await page.mouse.move(5, 5);
    const a = await x(); await wait(page, 400); const b = await x();
    check(a !== b, 'marquee does not move');
    if (touch) await page.locator('[data-band-pause]').tap(); else await page.locator('[data-band]').hover();
    await wait(page, 100);
    const c = await x(); await wait(page, 400);
    check(c === (await x()), 'marquee does not pause');
    /* parallax */
    await show('.fest', 'end'); const p1 = await css('.fest img', 'transform');
    await show('.fest', 'start'); const p2 = await css('.fest img', 'transform');
    check(p1 !== p2, 'festive photo does not move');

    if (touch) {
      await show('.best li');
      await page.locator('.best [data-fold]').first().tap();
      await wait(page, 700);
      check((await css('.best .worn', 'opacity')) === '1', 'draped photo not shown');
      const size = await page.locator('.best [data-fold]').first().boundingBox();
      check(width < 768 || (size.height >= 44 && size.width >= 44), 'toggle too small'); // on phones the whole photo is the button
      await snap('folded-draped-toggle');
      if (width < 600) {
        await page.evaluate(() => document.querySelectorAll('[data-story] li')[1].scrollIntoView({ block: 'center', behavior: 'instant' }));
        await wait(page, 1200); await snap('details-card-2');
      }
    } else {
      /* sticky story */
      const seen = [];
      for (const at of [0.1, 0.5, 0.9]) {
        await page.evaluate((f) => { const s = document.querySelector('[data-story]'); const r = s.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * f, behavior: 'instant' }); }, at);
        await wait(page, 1200);
        seen.push(await page.evaluate(() => [...document.querySelectorAll('[data-story] li')].map((l) => getComputedStyle(l.querySelector('.shot')).opacity).join('') + ' ' + Math.round(document.querySelector('[data-story] .frame').getBoundingClientRect().top)));
        await snap(`details-${seen.length}`);
      }
      check(seen.join() === '100 64,010 64,001 64', `story: ${seen}`);
      const header = await page.evaluate(() => [getComputedStyle(document.querySelector('.site-header'), '::after').transform, document.querySelector('.site-header').offsetHeight]);
      check(header[0].startsWith('matrix(1,') && header[1] === 84, `header ${header}`);
      await page.locator('[data-menu] button').first().hover(); await wait(page, 600);
      const mega = await page.locator('.is-open .mega').boundingBox();
      check(mega && mega.width === (await page.evaluate(() => document.querySelector('.site-header').clientWidth)) && Math.round(mega.y) === 64, `mega ${JSON.stringify(mega)}`);
      await snap('header-small-menu');
      await page.mouse.move(5, 400);
      for (const [sel, n] of [['.collections li:nth-child(2) a', 'collections'], ['.best li:nth-child(2) .photo', 'product'], ['.occasions li:nth-child(3) .tile', 'occasions'], ['.strip li:nth-child(2) .peek', 'closer']]) {
        await show(sel); await page.locator(sel).hover({ position: { x: 20, y: 60 } }); await wait(page, 1300); await snap(`hover-${n}`);
      }
      check((await css('.strip li:nth-child(2) .over', 'opacity')) === '1', 'no hover layer');
      /* drag */
      await show('[data-rail]');
      const box = await page.locator('[data-track]').boundingBox();
      await page.mouse.move(box.x + 700, box.y + 100); await page.mouse.down();
      await page.mouse.move(box.x + 250, box.y + 100, { steps: 8 }); await page.mouse.up();
      await wait(page, 1200);
      const drag = await page.evaluate(() => { const t = document.querySelector('[data-track]'); return [t.scrollLeft, t.style.scrollSnapType, location.pathname]; });
      check(drag[0] > 200 && !drag[1] && drag[2] === '/', `drag ${drag}`);
    }
  }
  const [shift, moved] = await page.evaluate(() => [window.shift, window.moved]);
  check(shift < 0.01, `layout shift ${shift.toFixed(4)}: ${moved.slice(0, 5).join('; ')}`);
  await context.close();
}

const sizes = { 1440: 900, 1024: 768, 768: 1024, 390: 844 };
const wanted = process.argv.slice(2);
const jobs = wanted.length ? wanted : [...Object.keys(sizes), '1440r', '390r'];
await Promise.all(jobs.map((j) => run(parseInt(j), sizes[parseInt(j)], j.endsWith('r'))));
await browser.close();
console.log(problems.length ? [...new Set(problems)].join('\n') : 'effects: all checks passed');
process.exitCode = problems.length ? 1 : 0;
