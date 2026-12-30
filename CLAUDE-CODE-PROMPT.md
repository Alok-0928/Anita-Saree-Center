# Anita Saree Centre — Claude Code prompt (phases mein)

> **Kaise use karna hai:** VS Code mein `AnitaSareeCentre` folder kholo. Claude Code mein **pehle MASTER CONTEXT paste karo**, phir ek-ek karke Phase 1, 2, 3… do. Har phase ke baad `npm run dev` se site desktop aur phone dono par check karo, tabhi agla phase do.
> Images aur videos baad mein `assets/images` aur `assets/videos` mein daal dena.

---

## MASTER CONTEXT (sabse pehle ye paste karo)

```
You are a senior front-end engineer and art director building a premium, launch-ready website for "Anita Saree Centre", an Indian saree store (handloom and designer sarees: Banarasi, Kanjivaram, Paithani, Chanderi, Bandhani, Patola, Kota Doria, Tant, cotton, linen, organza, georgette, chiffon). It sells online across India AND runs a physical store with a bridal room. Built by Kreative Studio. It must feel like a top-tier Indian ethnic-wear boutique site: rich but restrained, heritage meets modern, never cluttered like a marketplace, never template-looking.

REFERENCE: ./index.html is a working single-file prototype. It is the source of truth for brand, copy, colours, the 16 sample sarees (fabric, occasion, colour, price, MRP, weave origin, description), add-ons (blouse stitching ₹650, tassels ₹250, gift box ₹150), wishlist, bag, bridal appointment flow, weave guide, reseller tiers and FAQ. Read it fully before coding. Re-use its data and wording; improve the design and structure. Its SVG saree drawings are the fallback when real photos are missing.

INSPIRATION (patterns only, never copy): premium Indian saree and ethnic-wear sites — shop by weave and occasion, weave-origin storytelling, big editorial drape photography, product pages with drape/pallu/border close-ups, blouse stitching and fall-pico add-ons, WhatsApp ordering, video-call shopping, store visit and bridal appointments. Do NOT copy any real brand's name, logo, text, photos, layout pixel-for-pixel or code. Do NOT use or reference "Anita Dongre" — it's an unrelated brand.

TECH STACK:
- Astro (latest stable) + TypeScript, static output, real routes.
- Plain CSS with CSS custom properties. No Tailwind, no UI kit.
- Vanilla TypeScript / small Web Components for bag, wishlist, filters, add-ons, forms. No React unless I ask.
- Motion: GSAP + ScrollTrigger and Lenis smooth scroll (npm). Everything off under prefers-reduced-motion.
- Fonts self-hosted via @fontsource: "Marcellus" (headings), "Mulish" (body).
- Astro <Image /> for photos; <video muted playsinline loop autoplay> with poster for videos.

DESIGN SYSTEM (light theme only):
- Colours: ivory #FBF6EE (background), paper #FFFDF8, ink #2B1A16, muted #7A665F, line #EADFCE, sindoor maroon #6E1423 (primary), wine #4A0D18 (footer/top bar), antique gold #C9A24B (accents, ornaments, borders), gold-light #E9D59B, peacock teal #0F5E5C (discount text only), rose #F4E4DC (soft panels).
- Signature details: a thin woven "zari border" strip (maroon with gold stripes) between major sections; small gold ornament lines around section eyebrows; arch-shaped image frames (temple/jharokha arch) for hero and feature images.
- Type: Marcellus 400 headings (large, line-height 1.1), Mulish 400–700 body 16–17px. Small caps-style eyebrows in gold with letter-spacing.
- Buttons: maroon solid, outline maroon, gold solid on dark sections. Square-ish (2px radius).
- Motion: slow fades and rises (0.6–1.2s), gentle parallax on drape photos, image clip reveals inside arches, soft zoom on hover. Never bouncy.

SITE MAP:
/ (Home), /shop, /shop/[fabric], /occasion/[occasion], /saree/[slug], /bridal, /weaves, /resellers, /visit, /faq, /shipping-exchange, /blouse-stitching, /privacy (sample), /404. Bag and wishlist are slide-in drawers on every page.

GLOBAL RULES FOR EVERY PHASE:
DO:
- Every page must look finished on desktop (1280px+) AND phone (360–430px). Test 360, 390, 768, 1024, 1440px. No horizontal scroll anywhere.
- Semantic HTML, alt text, labels on all fields, visible focus, 44px tap targets, keyboard support (Escape closes drawers/menus).
- Prices in ₹ with Indian formatting (en-IN). Show MRP struck through and % off.
- Keep address, phone, email, prices and reviews clearly marked as sample until the client gives real details. Footer line: "Sample website for a demo — sarees, prices, address and contact details are placeholders."
- After each phase: run `npm run build`, fix all errors/warnings, then give me a short summary (what changed, which files).

DO NOT:
- Do NOT use emojis, purple/blue gradients, glassmorphism, neon, or marketplace-style clutter (no flashing badges, no countdown timers).
- Do NOT invent real awards, "since 19xx" founding years, silk-mark certificates, celebrity claims or real customer reviews.
- Do NOT add a real payment gateway, analytics, tracking or external form services. Checkout, WhatsApp and forms are demos.
- Do NOT add a dark mode.
- Do NOT delete or edit ./index.html or anything in ./assets.
- Do NOT create a git branch, commit or push without asking me first and waiting for my "yes".

Reply only with "Context understood" and a 6-line plan. Wait for Phase 1.
```

---

## PHASE 1 — Setup, design system, layout

```
PHASE 1: Foundation.
1. Create the Astro + TypeScript project in ./site. Install gsap, lenis, @fontsource/marcellus, @fontsource/mulish.
2. tokens.css + global.css: colours, type, spacing, buttons, form fields, the zari-border strip component, gold ornament eyebrow, arch frame utility, reduced-motion rule.
3. src/lib/motion.ts: Lenis + ScrollTrigger init; helpers reveal(), archReveal() (image grows inside arch), parallax(). Off under reduced motion.
4. BaseLayout: wine top bar with 3 rotating messages (free shipping above ₹2,999 / free fall & pico / video call shopping); sticky header (logo mark + "Anita" + "SAREE CENTRE"), nav: Shop (mega menu: by weave, by occasion, by colour swatches, one featured saree), Bridal, Weaves, Resellers, Visit store; icons: search overlay, wishlist with count, bag with count. Header hides on scroll down, shows on scroll up.
5. Mobile: full-screen menu with large serif links and accordions; bottom-fixed "WhatsApp us" pill on phone.
6. Footer (wine): newsletter, 3 link columns, zari strip above, sample-details line. Placeholder pages for all routes + 404.
DO: test header/mega menu/mobile menu at 360px and 1440px. DO NOT build page content yet.
```

---

## PHASE 2 — Data, saree card, bag & wishlist

```
PHASE 2: Data and core components.
1. src/data/sarees.ts: port all 16 sarees from ./index.html with slug, fabric, occasions, colour, price, MRP, weave + region, description, care. Add image file names (front-drape, pallu, border-closeup, worn/model) per saree. src/data/weaves.ts, occasions.ts, faq.ts, addons.ts.
2. SareeVisual.astro: real photo if present in ./assets/images, otherwise the prototype's SVG saree drawing (port saree() for its 3 views).
3. SareeCard: 3:4 image, hover crossfade from drape to pallu photo, NEW tag, heart (wishlist), "Add to bag" sliding up on hover (always visible on phone), fabric · region line, name, price with MRP and % off, colour dot.
4. src/lib/store.ts: bag + wishlist in localStorage (try/catch), items keyed by saree + selected add-ons, custom events so badges update everywhere; badge pop animation.
5. Bag drawer: free-shipping progress (₹2,999), lines with add-ons listed, quantity, remove, subtotal, shipping (₹99 below threshold), COD note, Checkout (demo message), "Order on WhatsApp" (demo toast). Wishlist drawer with Move to bag.
DO: one source of truth for data. DO NOT show NaN; clamp quantity 1–10.
```

---

## PHASE 3 — Home page

```
PHASE 3: Home (/), each section with reveal animations.
1. HERO: split — left headline "Six yards of something you'll keep forever.", gold eyebrow, copy, buttons (Shop sarees / Book a bridal appointment), 3 small stats; right a tall arch frame with hero video ./assets/videos/hero-drape.mp4 (poster hero-drape.jpg, fallback SVG drape). Phone: arch on top, text below.
2. Zari strip.
3. SHOP BY WEAVE: 8 tiles (Banarasi, Kanjivaram, Paithani, Chanderi, Bandhani, Organza, Cotton, Georgette) with fabric close-up photos, slow zoom on hover.
4. SHOP BY OCCASION: bento grid (Wedding large, Festive, Party, Office, Daily) with editorial photos and dark gradient for text.
5. NEW ARRIVALS: horizontal scroll-snap rail with prev/next and drag on desktop.
6. THE BRIDAL ROOM: maroon band, arch image of bridal sarees, 3 steps, gold CTA.
7. WEAVE STORY: one featured weave (Paithani) with a loom video (loom.mp4) and short story, link to /weaves.
8. Promises row (4 custom line icons, no emoji), sample reviews (labelled), Instagram-style grid (sample handle), newsletter.
DO: calm, generous spacing; phone rails swipe smoothly; no layout shift. DO NOT autoplay sound or show pop-ups.
```

---

## PHASE 4 — Shop, fabric & occasion pages

```
PHASE 4: /shop, /shop/[fabric], /occasion/[occasion].
1. Header banner per fabric/occasion with a short story line.
2. Filters: fabric, occasion, colour swatches, price range, plus "Handloom only" toggle; sort (newest, most loved, price low–high, high–low). Filters sync to URL query; back/forward works.
3. Desktop sticky filter column; phone bottom-sheet "Filter & sort" with "Show N sarees".
4. Active filter chips + Clear all; animated grid updates; empty state.
5. Quick view modal: gallery, price, add-ons, add to bag.
DO: instant filtering without reload.
```

---

## PHASE 5 — Saree product page

```
PHASE 5: /saree/[slug] (generate all 16).
1. Gallery: drape, pallu, border close-up, worn photo (+ optional video); thumbnails on desktop, swipe with dots on phone; click-to-zoom with pan.
2. Info: fabric · region eyebrow, name, price + MRP + % off, "inclusive of taxes · fall & pico free", description, spec grid (fabric, weave, length 5.5 m + 0.8 m blouse, occasion, care).
3. Add-ons as selectable cards with live price: blouse stitching (opens a small measurement note), tassels, gift box.
4. Quantity, Add to bag, Order on WhatsApp (demo), Save to wishlist. PIN code delivery check (6-digit validation, demo estimate).
5. Sticky add-to-bag bar on phone after the main button scrolls away.
6. Accordions: details, care, shipping & exchange. "Complete the look" (2 related sarees) + "You may also like" rail.
DO: Product JSON-LD with sample data, unique title/meta per page.
```

---

## PHASE 6 — Bridal, Weaves, Resellers, Visit, content pages

```
PHASE 6:
- /bridal: maroon hero, what to expect, budget guide bars per function, appointment form (name, WhatsApp, in-store/video call, date with min tomorrow, time slot pills, wedding month, budget, functions & colours) with validation and a demo success panel.
- /weaves: guide to every weave (region, how it's made, how it feels, when to wear) with photo/swatch and "Shop this weave"; sticky side index on desktop.
- /resellers: hero, 3 wholesale tiers (10–24 = 20%, 25–99 = 30%, 100+ = 40% off), a simple bulk estimator (pieces × average price → tier and savings), reseller application form (GST optional), catalogue button (demo).
- /visit: store info (sample address/hours), map placeholder, directions button (demo), "book a visit" link, store photos.
- /faq, /shipping-exchange, /blouse-stitching (process + price list), /privacy — clearly marked sample policies.
All forms: inline validation, demo success, submit logic isolated in src/lib/submitForm.ts.
DO: no dead links anywhere. DO NOT send data.
```

---

## PHASE 7 — Media, polish, performance, QA

```
PHASE 7: Finish.
1. Wire all photos/videos from ./assets into their places (keep fallbacks). Responsive images, width/height set, lazy-load below the fold; pause videos off-screen; posters for every video.
2. Micro-interactions: link underline in gold, button fills, card hover, heart fill animation, "Added" check state on buttons. Subtle only.
3. Astro view transitions between pages; header persists.
4. SEO: titles/descriptions, Open Graph, sitemap, robots.txt, LocalBusiness (ClothingStore) JSON-LD with sample data.
5. Accessibility pass: keyboard walkthrough, AA contrast (gold text only on dark or large), skip link, aria-live for bag updates.
6. QA at 360/390/768/1024/1440: click every link, filters, add-ons, bag, wishlist, all forms. `npm run build` passes. Lighthouse mobile ≥ 90 performance, ≥ 95 others — report scores.
7. README: run/build, where to edit sarees, prices, add-ons, tiers, store details; how to connect a real checkout/WhatsApp number and form endpoint later; Netlify/Vercel deploy steps (root ./site). DO NOT deploy.
Then ask: "Should I initialise git and make the first commit?" and wait for my yes.
```

---

**Tip:** Koi section kamzor lage to likho: *"This section looks generic. Make it feel like a premium heritage saree boutique: more whitespace, larger Marcellus heading, arch-framed image, gold ornament eyebrow, subtle reveal. Fix for desktop and phone."*
