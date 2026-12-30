import { chromium } from 'playwright-core';
export const base = process.env.BASE_URL ?? 'http://localhost:4321';
export const launch = () => chromium.launch({ channel: 'chrome' });
/** Collects console errors, page errors and failed requests. */
export function watch(page, log) {
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && log.push(`${page.url()} console: ${m.text()}`));
  page.on('pageerror', (e) => log.push(`${page.url()} error: ${e.message}`));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith(base) && !r.url().includes('no-such-page') && log.push(`${r.status()} ${r.url()}`));
}
/** Finger on the screen, moved by dx, dy. `cdp` is a CDP session of the page. */
export async function finger(page, cdp, x, y, dx, dy) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 12; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 12, y: y + (dy * i) / 12 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
