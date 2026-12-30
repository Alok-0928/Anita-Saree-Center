/* Shopping flows. Usage: node tests/flows.mjs [listing|bag|checkout|header]  (no name runs all) */
import assert from 'node:assert/strict';
import { base, launch, watch } from './browser.mjs';

const browser = await launch();
const log = [];
let failed = 0;
async function test(name, run, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 850 }, reducedMotion: 'reduce', ...options });
  context.setDefaultTimeout(8000);
  // Never contact WhatsApp from a test.
  await context.route(/wa\.me|whatsapp\.com/, (r) => r.fulfill({ body: 'stub' }));
  const page = await context.newPage();
  watch(page, log);
  try {
    await run(page, context);
    console.log(`  ok   ${name}`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${name}\n       ${e.message.split('\n').slice(0, 8).join('\n       ')}`);
  }
  await context.close();
}
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const visible = (page) => page.locator('[data-grid] > li:not([hidden]) h3').allTextContents();
const seed = (context, bag) => context.addInitScript((b) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('asc-bag', b); } }, JSON.stringify(bag));
const bagText = (page) => page.locator('#bag').innerText();
const P = '/sarees/lavender-stone-work-crush-chiffon';

const suites = {
  async listing() {
    await test('filters, chips, URL and reload', async (page) => {
      await page.goto(base + '/shop');
      assert.equal((await visible(page)).length, 11);
      await page.getByLabel('Shringar Stone').first().check();
      assert.equal((await visible(page)).length, 4);
      await page.locator('.swatch', { hasText: 'Green' }).click();
      assert.deepEqual(await visible(page), ['Pista Green Stone Work Crush Chiffon']);
      assert.match(page.url(), /collection=shringar-stone&colour=Green/);
      await page.reload();
      assert.equal((await visible(page)).length, 1);
      await page.locator('[data-chip="colour:Green"]').click();
      assert.equal((await visible(page)).length, 4);
      await page.locator('[data-chips] [data-clear]').click();
      assert.equal((await visible(page)).length, 11);
      assert.equal(new URL(page.url()).search, '');
    });
    await test('occasion with & in shared link', async (page) => {
      await page.goto(base + '/shop?occasion=Haldi+%26+Mehendi');
      assert.equal((await visible(page)).length, 4);
    });
    await test('sort orders', async (page) => {
      await page.goto(base + '/shop');
      const prices = () => page.locator('[data-grid] > li:not([hidden])').evaluateAll((l) => l.map((e) => Number(e.dataset.price)));
      await page.locator('select[name=sort]').selectOption('price-asc');
      let p = await prices(); assert.deepEqual(p, [...p].sort((a, b) => a - b));
      await page.locator('select[name=sort]').selectOption('price-desc');
      p = await prices(); assert.deepEqual(p, [...p].sort((a, b) => b - a));
      await page.locator('select[name=sort]').selectOption('discount');
      assert.match(page.url(), /sort=discount/);
      await page.locator('select[name=sort]').selectOption('newest');
      assert.match((await visible(page))[0], /Embroidered/);
    });
    await test('price slider and empty state', async (page) => {
      await page.goto(base + '/shop');
      const max = page.getByLabel('Highest price');
      await max.focus();
      while (Number(await max.inputValue()) > 900) await page.keyboard.press('ArrowLeft');
      assert.equal((await visible(page)).length, 2);
      assert.match(page.url(), /max=900/);
      await page.goto(base + '/shop?collection=bandhani&colour=Blue');
      assert.ok(await page.getByText('Nothing matches yet').isVisible());
      await page.locator('[data-none] [data-clear]').click();
      assert.equal((await visible(page)).length, 11);
    });
    await test('phone filter sheet', async (page) => {
      await page.goto(base + '/shop');
      await page.getByRole('button', { name: /Filter/ }).click();
      await page.locator('#filter-sheet').getByLabel('Bandhani').check();
      assert.equal(await page.locator('[data-show]').innerText(), 'Show 1 saree');
      await page.locator('[data-show]').click();
      assert.equal((await visible(page)).length, 1);
    }, phone);
    await test('search dropdown and results page', async (page) => {
      await page.goto(base + '/');
      await page.getByRole('button', { name: 'Search', exact: true }).click();
      await page.keyboard.type('pink georgette');
      await page.locator('#search-results li').first().waitFor();
      assert.ok((await page.locator('#search-results li').count()) >= 2);
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/search\?q=pink/);
      assert.ok((await visible(page)).every((n) => /./.test(n)) && (await visible(page)).length >= 2);
      await page.goto(base + '/search?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E');
      assert.ok(await page.getByText('Nothing matches yet').isVisible());
    });
  },
  async bag() {
    await test('quick view, add, drawer, count', async (page) => {
      await page.goto(base + '/shop');
      await page.locator('[data-card]').first().hover();
      await page.locator('[data-quick]').first().click();
      await page.locator('#quick-view .qv__thumbs button').nth(1).click();
      assert.match(await page.locator('.qv__main').getAttribute('alt'), /model view/);
      await page.locator('#quick-view [data-add]').click();
      await page.locator('#bag .line').waitFor();
      assert.equal(await page.locator('[data-count=bag]').textContent(), '1');
      assert.equal(await page.locator('dialog[open]').count(), 1);
    });
    await test('product add-ons, size check, quantity, live price', async (page) => {
      await page.goto(base + P);
      const main = page.locator('[data-main-add]');
      await page.getByLabel(/Blouse stitching/).first().check();
      assert.match(await main.innerText(), /1,700/);
      await main.click();
      assert.match(await page.locator('[data-size-error]').innerText(), /Choose a blouse size/);
      await page.getByLabel(/Blouse size/).selectOption('36');
      await page.locator('[data-look=giftwrap]').click();
      await page.getByRole('button', { name: 'One more', exact: true }).click();
      assert.match(await main.innerText(), /3,700/);
      const href = decodeURIComponent(await page.locator('[data-buy-now]').getAttribute('href'));
      assert.match(href, /wa\.me\/91XXXXXXXXXX\?text=/);
      assert.match(href, /Lavender Stone Work Crush Chiffon × 2[\s\S]*Blouse stitching \(size 36\)[\s\S]*Gift wrap[\s\S]*3,700/);
      await main.click();
      await page.locator('#bag .line').waitFor();
      const text = await bagText(page);
      assert.match(text, /size 36/); assert.match(text, /ships free/); assert.match(text, /₹3,700/);
    });
    await test('quantity, coupons, free-shipping bar, persistence', async (page, context) => {
      await seed(context, [{ id: '03', qty: 1, addons: [] }]);
      await page.goto(base + '/cart');
      const cart = page.locator('[data-cart=page]');
      await cart.locator('.line').waitFor();
      assert.match(await cart.innerText(), /Add ₹1,949 more for free shipping/);
      assert.match(await cart.locator('.totals__sum').innerText(), /₹1,149/);
      const code = cart.getByLabel('Coupon code');
      await code.fill('nope'); await cart.getByRole('button', { name: 'Apply' }).click();
      await cart.getByText(/not a valid code/).waitFor();
      await code.fill('FESTIVE200'); await cart.getByRole('button', { name: 'Apply' }).click();
      await cart.getByText(/works on bags of ₹2,500 or more. Add ₹1,450/).waitFor();
      await code.fill('welcome10'); await cart.getByRole('button', { name: 'Apply' }).click();
      await cart.getByText('WELCOME10 applied').waitFor();
      assert.match(await cart.locator('.totals__sum').innerText(), /₹1,044/); // 1050 - 105 + 99
      await cart.locator('.coupon--on button').click();
      const more = cart.getByRole('button', { name: /One more/ });
      await more.click(); await cart.locator('.stepper span', { hasText: '2' }).waitFor(); await more.click();
      await cart.getByText('Your order ships free').waitFor();
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'One more Lavender Stone Work Crush Chiffon');
      await code.fill('FESTIVE200'); await cart.getByRole('button', { name: 'Apply' }).click();
      await cart.getByText('FESTIVE200 applied').waitFor();
      assert.match(await cart.locator('.totals__sum').innerText(), /₹2,950/);
      await page.reload();
      await cart.getByText('FESTIVE200 applied').waitFor();
      await cart.getByRole('button', { name: /One less/ }).click();
      await cart.getByText(/works on bags of/).waitFor(); // coupon stops when the bag drops below its minimum
      await cart.getByRole('button', { name: /to wishlist/ }).click();
      await cart.getByText('Your bag is empty').waitFor();
      assert.equal(await page.locator('[data-count=wishlist]').textContent(), '1');
    });
    await test('stock limit counts every line of a saree', async (page, context) => {
      await seed(context, [{ id: '03', qty: 8, addons: [] }]);
      await page.goto(base + P);
      await page.locator('[data-main-add]').click();
      await page.getByText(/already have all we have/).waitFor();
      assert.equal(await page.locator('[data-count=bag]').textContent(), '8');
    });
    await test('damaged saved data does not break the site', async (page, context) => {
      await context.addInitScript(() => { localStorage.setItem('asc-bag', '[{"id":5},null,{"id":"zz","qty":2,"addons":[]}]'); localStorage.setItem('asc-wishlist', '{oops'); });
      await page.goto(base + '/cart');
      await page.locator('[data-cart=page]').getByText('Your bag is empty').waitFor();
    });
    await test('wishlist page and recently viewed', async (page) => {
      await page.goto(base + '/sarees/mustard-bandhani-zari-saree');
      await page.locator('.extra [data-wish]').click();
      await page.goto(base + P);
      await page.locator('[data-recent] .mini').waitFor();
      assert.match(await page.locator('[data-recent] .mini').innerText(), /Mustard Bandhani/);
      await page.goto(base + '/wishlist');
      assert.equal(await page.locator('[data-saved] > li:visible').count(), 1);
      await page.locator('[data-saved] > li:visible [data-wish]').click();
      assert.ok(await page.getByText('Nothing saved yet').isVisible());
    });
    await test('gallery: draped toggle, lightbox zoom, sticky bar', async (page) => {
      await page.goto(base + P);
      await page.getByRole('button', { name: 'Draped' }).first().click();
      assert.match(await page.locator('.slide.is-on img').getAttribute('alt'), /model view/);
      await page.getByRole('button', { name: 'Open larger photo' }).click();
      assert.match(await page.locator('[data-lightbox] img').getAttribute('alt'), /model view/);
      await page.locator('[data-zoom-toggle]').click();
      assert.ok(await page.locator('[data-zoom-toggle].is-zoomed').count());
      await page.keyboard.press('ArrowRight');
      assert.match(await page.locator('[data-lightbox] img').getAttribute('alt'), /close-up/);
      await page.keyboard.press('Escape');
      await page.evaluate(() => scrollTo(0, 1600));
      await page.locator('[data-sticky].is-on').waitFor();
      await page.locator('[data-sticky-add]').click();
      await page.locator('#bag .line').waitFor();
    });
    await test('flying photo with motion on', async (page) => {
      await page.goto(base + '/shop');
      await page.locator('[data-add]').first().click();
      await page.locator('body > img').waitFor({ state: 'attached' });
      await page.locator('#bag[open] .line').waitFor();
      assert.equal(await page.locator('body > img').count(), 0);
    }, { reducedMotion: 'no-preference' });
  },
  async checkout() {
    const fill = async (page) => {
      for (const [l, v] of [['Full name', 'Test Shopper'], ['Phone (WhatsApp)', '98765 43210'], ['Address', '12 Sample Street, Test Nagar'], ['PIN code', '400001'], ['City', 'Mumbai']]) await page.getByLabel(l).fill(v);
      await page.getByLabel('State').selectOption('Maharashtra');
    };
    const bag = [{ id: '03', qty: 1, addons: ['blouse'], blouseSize: 'custom', blouseNote: 'Long <b>sleeves</b>' }, { id: '09', qty: 2, addons: [] }];
    await test('validation, WhatsApp message, thank-you, restore', async (page, context) => {
      await seed(context, bag);
      await context.addInitScript(() => { if (!localStorage.getItem('asc-coupon')) localStorage.setItem('asc-coupon', '"WELCOME10"'); });
      await page.goto(base + '/checkout');
      await page.locator('[data-lines] li').first().waitFor();
      await page.locator('[data-place]').click();
      assert.equal(await page.locator('.field-error:not(:empty)').count(), 6);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'name');
      await fill(page);
      const popup = context.waitForEvent('page');
      await page.locator('[data-place]').click();
      const tab = await popup;
      await tab.waitForURL(/wa\.me/);
      const url = new URL(tab.url());
      const text = url.searchParams.get('text');
      assert.equal(url.pathname, '/91XXXXXXXXXX');
      for (const part of ['1. Lavender Stone Work Crush Chiffon × 1 – ₹1,700', 'Blouse stitching (custom size: Long <b>sleeves</b>)', '2. Bottle Green Siroski Stone Georgette × 2 – ₹1,700', 'Subtotal: ₹3,400', 'Coupon WELCOME10: –₹340', 'Shipping: Free', '*Total: ₹3,060*', 'Test Shopper', 'Mumbai, Maharashtra – 400001', 'Phone: 98765 43210', 'Payment: Cash on Delivery'])
        assert.ok(text.includes(part), `missing "${part}" in:\n${text}`);
      await page.waitForURL(/thank-you/);
      assert.match(await page.locator('[data-ref]').innerText(), /ASC-/);
      assert.equal(await page.locator('[data-count=bag]').textContent(), '0');
      const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
      assert.ok(!/Test Shopper|98765|Sample Street/.test(stored), 'personal details were stored');
      await page.locator('[data-restore]').click();
      assert.equal(await page.locator('[data-count=bag]').textContent(), '3');
    });
    await test('blocked pop-up still lets the order through', async (page, context) => {
      await seed(context, bag);
      await context.addInitScript(() => { window.open = () => null; });
      await page.goto(base + '/checkout');
      await page.locator('[data-lines] li').first().waitFor();
      await fill(page);
      await page.locator('[data-place]').click();
      await page.getByRole('link', { name: /Open WhatsApp/ }).click();
      await page.waitForURL(/thank-you/);
    });
    await test('empty checkout', async (page) => {
      await page.goto(base + '/checkout');
      await page.getByText('nothing to check out yet').waitFor();
    });
  },
  async header() {
    await test('mega menu by hover and keyboard', async (page) => {
      await page.goto(base + '/');
      const button = page.getByRole('button', { name: 'Collections' });
      await button.hover();
      assert.equal(await button.getAttribute('aria-expanded'), 'true');
      await page.mouse.move(600, 700); await page.waitForTimeout(300);
      assert.equal(await button.getAttribute('aria-expanded'), 'false');
      await button.focus(); await page.keyboard.press('Enter');
      assert.equal(await button.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Tab');
      assert.match(await page.evaluate(() => document.activeElement.getAttribute('href')), /collections/);
      await page.keyboard.press('Escape');
      assert.equal(await button.getAttribute('aria-expanded'), 'false');
      assert.match(await page.evaluate(() => document.activeElement.textContent), /Collections/);
    });
    await test('drawer keeps focus inside, Esc returns it, WhatsApp hides', async (page) => {
      await page.goto(base + '/');
      const bag = page.locator('[data-bag-icon]');
      await bag.click();
      await page.waitForTimeout(350);
      assert.equal(await page.locator('a.whatsapp').isVisible(), false);
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        assert.ok(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('#bag')));
      }
      await page.keyboard.press('Escape');
      assert.ok(await page.evaluate(() => document.activeElement.hasAttribute('data-bag-icon')));
    });
    await test('header shrinks, slider moves and pauses', async (page) => {
      await page.goto(base + '/');
      await page.locator('[data-dot="1"]').click();
      assert.match(await page.locator('.hero .slide.is-on').textContent(), /Soft pastels/);
      await page.mouse.move(640, 840);
      await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 600); });
      await page.locator('.site-header.is-small').waitFor();
      await page.waitForTimeout(6000);
      assert.match(await page.locator('.hero .slide.is-on').textContent(), /Light to wear/);
    }, { reducedMotion: 'no-preference' });
    await test('phone menu, swipe rail, signup form', async (page) => {
      await page.goto(base + '/');
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.locator('#menu').getByRole('link', { name: 'Bandhani' }).click();
      await page.waitForURL(/collections\/bandhani/);
      await page.goto(base + '/');
      await page.locator('#signup-phone').fill('123');
      await page.getByRole('button', { name: 'Keep me posted' }).click();
      assert.match(await page.locator('#signup-msg').innerText(), /10-digit/);
      await page.locator('#signup-phone').fill('9876543210');
      await page.getByRole('button', { name: 'Keep me posted' }).click();
      assert.match(await page.locator('#signup-msg').innerText(), /not sent or saved/);
    }, phone);
    await test('404 page and every internal link', async (page) => {
      const response = await page.goto(base + '/no-such-page');
      assert.equal(response.status(), 404);
      assert.ok(await page.getByText('slipped out of its folds').isVisible());
      const queue = ['/'], seen = new Set(queue), bad = [];
      while (queue.length) {
        const path = queue.shift();
        const r = await page.request.get(base + path);
        if (r.status() !== 200) { bad.push(`${r.status()} ${path}`); continue; }
        for (const [, href] of (await r.text()).matchAll(/href="(\/[^"#?]*)/g)) if (!seen.has(href)) { seen.add(href); queue.push(href); }
      }
      assert.deepEqual(bad, []);
      console.log(`       ${seen.size} links checked`);
    });
  },
};
for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(suites)) {
  console.log(name);
  await suites[name]();
}
await browser.close();
const noise = log.filter((l) => !/no-such-page/.test(l));
if (noise.length) console.log('Console problems:\n' + noise.join('\n'));
process.exitCode = failed || noise.length ? 1 : 0;
