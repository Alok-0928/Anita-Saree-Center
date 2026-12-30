import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Replace with the real domain before launch, or set SITE_URL when building.
  site: process.env.SITE_URL ?? 'https://anitasareecentre.example',
  output: 'static',
  // Small stylesheet, so inlining it saves a render-blocking request.
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
  // Photos and videos live one level up, in ../assets.
  vite: { server: { fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] } } },
});
