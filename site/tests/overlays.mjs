/* Screenshots of menus, drawers and other states. */
import { fileURLToPath } from 'node:url';
import { base, launch } from './browser.mjs';
const out = fileURLToPath(new URL('../../screenshots/', import.meta.url));
const browser = await launch();
const bag = JSON.stringify([{ id: '07', qty: 1, addons: ['blouse', 'giftwrap'], blouseSize: '36' }, { id: '03', qty: 1, addons: [] }]);
const open = async (phone, path) => {
  const context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  context.setDefaultTimeout(8000);
  context.setDefaultNavigationTimeout(30000); // every job starts at the same time
  await context.addInitScript((b) => localStorage.setItem('asc-bag', b), bag);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return page;
};
const shot = async (page, name) => {
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}${name}.jpg`, type: 'jpeg', quality: 80 });
};
const jobs = [
  async () => { const p = await open(false, '/'); await p.getByRole('button', { name: 'Collections' }).hover(); await shot(p, 'desktop/menu-collections'); await p.mouse.move(700, 850); await p.waitForTimeout(250); await p.locator('[data-bag-icon]').click(); await shot(p, 'desktop/bag-drawer'); await p.keyboard.press('Escape'); await p.getByRole('button', { name: 'Search', exact: true }).click(); await p.keyboard.type('green'); await p.locator('#search-results li').first().waitFor(); await shot(p, 'desktop/search-dropdown'); },
  async () => { const p = await open(false, '/shop?colour=Pink'); await p.locator('[data-card]:visible').nth(1).hover(); await shot(p, 'desktop/shop-hover'); await p.locator('[data-quick]:visible').nth(1).click(); await shot(p, 'desktop/quick-view'); },
  async () => { const p = await open(false, '/sarees/mustard-bandhani-zari-saree'); await p.getByRole('button', { name: 'Draped' }).first().click(); await p.getByLabel(/Blouse stitching/).first().check(); await shot(p, 'desktop/product-draped'); await p.evaluate(() => scrollTo(0, 1100)); await shot(p, 'desktop/product-sticky-bar'); },
  async () => { const p = await open(true, '/'); await shot(p, 'phone/home-first-screen'); await p.getByRole('button', { name: 'Open menu' }).click(); await shot(p, 'phone/menu'); await p.keyboard.press('Escape'); await p.locator('[data-bag-icon]').click(); await shot(p, 'phone/bag-drawer'); },
  async () => { const p = await open(true, '/shop'); await shot(p, 'phone/shop-first-screen'); await p.getByRole('button', { name: /Filter/ }).click(); await shot(p, 'phone/filter-sheet'); },
  async () => { const p = await open(true, '/sarees/peach-pink-shaded-zari-georgette'); await shot(p, 'phone/product-first-screen'); await p.evaluate(() => scrollTo(0, 1500)); await shot(p, 'phone/product-sticky-bar'); },
  async () => { const p = await open(false, '/'); await p.setViewportSize({ width: 1280, height: 800 }); for (const n of [1, 2]) { await p.locator(`[data-dot="${n}"]`).click(); await shot(p, `desktop/home-slide-${n + 1}`); } },
];
const results = await Promise.allSettled(jobs.map((job) => job()));
results.forEach((r) => r.status === 'rejected' && console.log(r.reason.message));
await browser.close();
process.exitCode = results.some((r) => r.status === 'rejected') ? 1 : 0;
