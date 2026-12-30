# Anita Saree Centre website

Static site built with Astro, TypeScript and plain CSS. All sarees, prices, reviews and contact details are samples.

## Run and build

```
npm install
npm run dev       # work locally at http://localhost:4321
npm run build     # type-check, then build into dist/
npm run preview   # serve the built site
```

Astro needs Node 22.23.4 or newer. The project installs its own copy (the `node` dev dependency), so an older Node 22 on your computer is fine. npm may still print an "unsupported engine" warning. Once your own Node is new enough, `npm uninstall node` removes the copy.

## Where to edit

| What | File |
| --- | --- |
| Sarees, prices, MRP, colours, care text | `src/data/sarees.ts` |
| Blouse stitching, tassels, gift box | `src/data/addons.ts` |
| Address, phone, hours, shipping fee, free-shipping limit, COD limit | `src/data/store.ts` |
| Wholesale tiers | `src/data/tiers.ts` |
| Weave guide and home page weave tiles | `src/data/weaves.ts` |
| Occasions | `src/data/occasions.ts` |
| Questions | `src/data/faq.ts` |
| Reviews (fictional samples) | `src/data/reviews.ts` |
| Menu and footer links | `src/data/navigation.ts` |
| Colours, type and spacing | `src/styles/tokens.css` |

Appointment slots and budget ranges are at the top of `src/pages/bridal.astro`. Policy pages hold their own text.

## Photos and videos

Put files in `../assets/images` and `../assets/videos`, using the names below, then rebuild. Photos can be jpg, png, webp or avif, at least 1600px on the long side. Resizing is automatic. A missing photo falls back to the drawn saree.

| Where | File name (without extension) |
| --- | --- |
| Each saree | `<slug>-front-drape`, `<slug>-pallu`, `<slug>-border-closeup`, `<slug>-worn` |
| Home hero | video `hero-drape`, poster photo `hero-drape` |
| Home band above "Shop by weave" | video `zari-closeup`, poster photo `weave-kanjivaram` |
| Home weave story | video `loom`, poster photo `loom` |
| Weave tiles, shop banners, weave guide | `weave-banarasi`, `weave-kota-doria`, and so on |
| Occasion tiles and banners | `occasion-wedding`, `occasion-festive`, `occasion-party`, `occasion-office`, `occasion-daily` |
| Shop banner | `shop-banner` |
| Bridal | `bridal-room` (home), `bridal-hero` (bridal page) |
| Resellers | `reseller-stack`, `reseller-parcel` |
| Store | `store-front`, `store-bridal-room`, `store-counter` |
| Instagram grid | `instagram-1` to `instagram-6` |
| Saree video (optional) | video `<slug>-video`, poster photo `<slug>-video` |

The slug is the saree's id in `src/data/sarees.ts`, for example `rani-banarasi-pallu.jpg`. Videos can be mp4 or webm. Keep them short, silent and under about 4 MB.

## Going live

- **Forms:** every form goes through `src/lib/submitForm.ts`. Post the data to your endpoint there and throw if it fails; the forms already show an error. Then change the demo success messages.
- **WhatsApp:** search for `data-demo` to find each demo button. Replace it with a link to `https://wa.me/<number>?text=<message>`.
- **Checkout:** the button is `data-checkout` in `src/components/BagPanel.astro`. `getBag()` and `bagTotals()` in `src/lib/store.ts` give you the order. Work out prices again on the server, because browser values can be changed.
- **Domain:** set `SITE_URL` when building, or edit `site` in `astro.config.mjs`. It feeds the sitemap, canonical links and share images.
- **Samples:** replace the sample notes, reviews, policies and the footer line. The structured data in `src/lib/jsonLd.ts` reads from the data files.

## Deploy

**Netlify:** set the base directory to `site`, the build command to `npm run build` and the publish directory to `site/dist`.

**Vercel:** set the root directory to `site` and turn on "Include files outside the root directory", because photos live in `../assets`. The Astro preset fills in the rest.

Set `SITE_URL` to the real address on either host.
