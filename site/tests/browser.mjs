import { chromium } from 'playwright-core';
export const base = process.env.BASE_URL ?? 'http://localhost:4321';
export const launch = () => chromium.launch({ channel: 'chrome' });
/** Collects console errors, page errors and failed requests. */
export function watch(page, log) {
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && log.push(`${page.url()} console: ${m.text()}`));
  page.on('pageerror', (e) => log.push(`${page.url()} error: ${e.message}`));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith(base) && !r.url().includes('no-such-page') && log.push(`${r.status()} ${r.url()}`));
}
