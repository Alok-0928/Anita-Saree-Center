/* Screenshots plus layout checks. Usage: node tests/screens.mjs 1440 390 */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { base, launch, watch } from './browser.mjs';

const widths = process.argv.slice(2).map(Number);
const out = fileURLToPath(new URL('../../screenshots/', import.meta.url));
const item = (id, qty, addons = [], more = {}) => ({ id, qty, addons, ...more });
const bag = JSON.stringify([item('07', 1, ['blouse', 'giftwrap'], { blouseSize: '36' }), item('03', 1)]);
const pages = {
  home: '/', shop: '/shop', collection: '/collections/shringar-stone', 'collection-no-banner': '/collections/bandhani', occasion: '/occasions/wedding',
  'new-arrivals': '/new-arrivals', product: '/sarees/lavender-stone-work-crush-chiffon', cart: '/cart', checkout: '/checkout', 'thank-you': '/thank-you',
  wishlist: '/wishlist', search: '/search?q=pink', about: '/about', visit: '/visit', faq: '/faq', 'policy-shipping': '/policies/shipping',
  'policy-exchange': '/policies/exchange-returns', 'policy-privacy': '/policies/privacy', 'policy-terms': '/policies/terms', 'not-found-404': '/no-such-page',
};
const browser = await launch();
const problems = [];
await Promise.all(
  widths.map(async (width) => {
    const phone = width < 600;
    const context = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, reducedMotion: 'reduce', hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
    await context.addInitScript((b) => {
      localStorage.setItem('asc-bag', b);
      localStorage.setItem('asc-wishlist', '["06","10","11"]');
      localStorage.setItem('asc-recent', '["01","08","11","09"]');
    }, bag);
    const folder = width === 1440 ? 'desktop' : width === 390 ? 'phone' : '';
    if (folder) mkdirSync(out + folder, { recursive: true });
    const page = await context.newPage();
    watch(page, problems);
    for (const [name, path] of Object.entries(pages)) {
      await page.goto(base + path, { waitUntil: 'load' });
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
        scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle');
      await page.waitForFunction(() => [...document.images].every((i) => i.complete || !i.checkVisibility()), null, { timeout: 5000 }).catch(() => {});
      if (name.includes('404')) for (let i = problems.length; i--; ) if (/no-such-page.*404/.test(problems[i])) problems.splice(i, 1); // expected
      const found = await page.evaluate(() => {
        const bad = [];
        const wide = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > wide) bad.push(`horizontal scroll ${document.documentElement.scrollWidth} > ${wide}`);
        if (document.querySelectorAll('h1').length !== 1) bad.push(`${document.querySelectorAll('h1').length} h1 elements`);
        for (const img of document.images) if (img.checkVisibility() && img.complete && !img.naturalWidth) bad.push(`broken image ${img.src}`);
        for (const img of document.images) if (!img.hasAttribute('alt')) bad.push(`no alt ${img.src}`);
        for (const el of document.querySelectorAll('main :is(h1,h2,h3,p,a,button,b,dd)')) {
          if (!el.checkVisibility({ visibilityProperty: true }) || el.closest('.sr-only,[data-track],.collections,.occasions,[inert]') || el.className.includes?.('sr-only')) continue;
          const r = el.getBoundingClientRect();
          if (r.width && (r.right > wide + 1 || r.left < -1)) bad.push(`off screen: ${el.tagName} ${el.textContent.trim().slice(0, 40)}`);
        }
        return bad;
      });
      problems.push(...found.map((f) => `${width} ${path}: ${f}`));
      if (folder) await page.screenshot({ path: `${out}${folder}/${name}.jpg`, fullPage: true, type: 'jpeg', quality: 80 });
    }
    await context.close();
  }),
);
await browser.close();
console.log(widths.join('+'), problems.length ? problems.join('\n') : 'OK: no overflow, broken images or console errors');
process.exitCode = problems.length ? 1 : 0;
