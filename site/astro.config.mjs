import { rm } from 'node:fs/promises';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// The original photos live in public/ so the shop owner can find them easily.
// Pages only use the small optimised copies, so the originals are left out of the build.
const dropOriginals = {
  name: 'drop-original-photos',
  hooks: {
    'astro:build:done': ({ dir }) => rm(new URL('Saree-Website-Images/', dir), { recursive: true, force: true }),
  },
};

const privatePages = /\/(cart|checkout|thank-you|wishlist|search)$/;

export default defineConfig({
  // Set SITE_URL to the real domain when building (see README).
  site: process.env.SITE_URL ?? 'https://anitasareecentre.example',
  output: 'static',
  trailingSlash: 'never',
  build: { inlineStylesheets: 'auto' },
  integrations: [sitemap({ filter: (page) => !privatePages.test(page.replace(/\/$/, '')) }), dropOriginals],
  devToolbar: { enabled: false },
});
