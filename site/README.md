# Anita Saree Centre website

Astro + TypeScript, plain CSS, no UI framework. Orders are handed over on WhatsApp.

## Run it

```bash
npm install
npm run dev       # http://localhost:4321, updates as you edit
npm run build     # type-checks, then builds into dist/
npm run preview   # opens the finished build
```

## Where things are

| To change | Edit |
|---|---|
| WhatsApp number, phone, address, hours, social links | `src/config/store.ts` |
| Shipping, COD, coupons, add-on prices, announcements, festive mode | `src/config/store.ts` |
| Sarees, prices, stock | `src/content/sarees.json` (see `ADDING-PRODUCTS.md`) |
| Collections, occasions, filter colours | `src/data/` |
| FAQ and policies | `src/data/faq.ts`, `src/data/policies.ts` |
| Colours, spacing, type sizes | `src/styles/tokens.css` |
| Order and payment step (Razorpay goes here) | `src/lib/payments.ts` |

**Effects:** the site uses photos only, no video. Hero slider: `src/components/Hero.astro`. Scroll reveals: `data-reveal` in `src/styles/global.css` and `src/scripts/site.ts`. Home page scroll and mouse effects: `src/scripts/effects.ts`. All of them switch off when a visitor prefers reduced motion.

**Photos:** originals stay in `public/Saree-Website-Images/`. The build makes small WebP copies and leaves the originals out of `dist/`.

## Test

Needs Google Chrome. Start `npm run preview`, then:

```bash
node tests/flows.mjs               # filters, bag, coupons, checkout, menus, links
node tests/screens.mjs 1440 390    # layout checks, saves to ../screenshots
node tests/overlays.mjs            # menus, drawers, quick view
node tests/links-seo.mjs           # built files: titles, structured data, image sizes
```

## Deploy to Vercel

1. Import the project in Vercel and set **Root Directory** to `site`.
2. Framework: Astro. Build command `npm run build`, output `dist`.
3. Add the environment variable `SITE_URL`, for example `https://www.your-domain.in`. Canonical links, the sitemap and share images use it.
4. Deploy.

## Before launch

- Replace every line marked CONFIRM in `src/config/store.ts`. **WhatsApp ordering does not work until the real number is there.**
- Confirm prices, MRP, stock, "New" and "Bestseller" marks in `sarees.json`.
- Have the store approve the policies and FAQ, then remove the draft note in `src/pages/policies/[slug].astro`.
- Add the shop's own story in `src/pages/about.astro`.
- Connect the signup form in `src/components/Signup.astro`, or remove it. It is a demo.
- Set `demoNotice: false` in `src/config/store.ts`.
