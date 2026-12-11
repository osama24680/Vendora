# Full-screen hero + floating glass navbar (home page)

Size: small-to-medium change. Status: approved by Osama 2026-12-09 (v2: stock photos + navbar redesign; replaces the v1 AI-image version).

## Why

Osama wants the first screen to fill the viewport, feel cohesive, and grab attention on arrival. v1 used AI images; he judged their quality very poor, so v2 uses edited stock photos. He also found the header too tall (black bar + white search row + white nav rail) and wants one slim, glossy, floating bar sitting on top of the full-screen hero.

## Goals

**Hero**
- Fills the whole viewport (`100svh`), starting at the very top of the page, behind the floating navbar.
- 3 slides, one per category with products in the API (Men's 22, Electronics 17, Women's 11; others 0):
  1. Women's Fashion (`6439d58a0049ad0b52b9003f`): **Crimson** – "Crimson Edit"
  2. Electronics (`6439d2d167d9aa4ca970649f`): **Midnight** – "Midnight Tech"
  3. Men's Fashion (`6439d5b90049ad0b52b90048`): **Emerald** – "Emerald Hour"
- Each slide: full-bleed photo, left gradient for text, faint giant watermark word, eyebrow, Fraunces title, one copy line, "Shop now" to the category, counter `01 / 03` + prev/next.
- Crossfade every 6 s; pauses on mouse hover, keyboard focus, hidden tab, and never autoplays under reduced motion (all as built in v1).

**Navbar**
- Remove the black AnnouncementBar entirely (Sign In / Sign Up there are redundant: Sign In lives in the navbar; Free Shipping and 24/7 Support already show in Features; phone/email in the footer).
- Remove the second white row (nav rail). Everything sits in one row: Logo → Search (left, next to the logo) → Browse Categories, Home, Shop, Brands → icons (wishlist, orders, cart) + Sign In / user menu.
- The row is a floating glass pill: translucent white with backdrop blur, rounded corners, a small gap from the top and sides of the window, soft shadow. Sticky on every page (not only home).

## Non-goals

- No change to the mobile drawer's contents (search and links stay inside it).
- No new pages or data.

## Anti-goals

- The pill must not cover page content on other pages (it stays in the document flow there).
- The mobile drawer must still open full-screen (no `transform`/`backdrop-filter` on its ancestors).
- No mirrored brand logos or other visible editing artefacts in photos.

## Approaches (navbar positioning)

- **Sticky pill in the flow (chosen):** `sticky top-3` with a top margin. Inner pages keep their spacing automatically; only the home hero pulls itself up under the pill with a negative top margin.
- Fixed pill + spacer on every page: more moving parts, every page must know the header height.

## Decisions

- Photos (Unsplash License, free; no attribution required):
  - Women's: `photo-1516575150278-77136aed6920`: hue −6, saturation 0.9, brightness 0.96, slight contrast.
  - Electronics: `photo-1591105866700-cb5d708ccd93`: dark background extended 1100 px to the left so the headphones sit right (not mirrored: mirroring reversed the brand name), brightness 1.08, cool tint.
  - Men's: `photo-1761646063238-d4e03387d80a`: neon green pulled to deep emerald (brightness 0.82, saturation 0.7, hue +12).
  - All cropped 1920×1080 WebP q80 into `public/images/hero/`, replacing the AI files. The "AI-generated image" pill is removed.
- Below `xl`, Home / Shop / Brands hide (Browse Categories stays); below `lg`, search hides into the mobile drawer (as today).
- Keep, don't delete: `AnnouncementBar.tsx` and the old bento `Hero` stay in the repo; the bar is removed from the layout, the old Hero still renders below the new one until Osama approves removing it.
- Title font: Fraunces (`font-display`), hero only.

## Left to the builder

- Exact glass values, pill height (~64 px), gaps, and the copy lines.

## Revision 2026-12-09 (after Osama saw it)

- Crimson photo cropped to drop the white wall strip on its right edge; Midnight extension now repeats + blurs the edge (no visible seam). Files renamed `-v2` so caches cannot serve the old cut.
- While the pill floats over the home hero it takes the current slide's colours (tinted glass, ink, accent on Search / cart / menu); once the hero scrolls out from under it, it returns to white glass. Driven by `data-hero-pos` / `data-hero-slide` on the hero and the `over-hero` variant + `:root:has()` tokens in `globals.css`, so it is correct on first paint (no JS flash).
- Pill lowered to 1.25rem from the top (hero offset 5.25rem); search/links group gap 1.25rem, 2.5rem at xl. Midnight now ice blue (ink #e3ecff, accent #8fb8ff) so it no longer shares Emerald's gold.
- Hero v3 elements (Osama picked all four): real best-seller card + Add to cart (lg+), labelled points on the photo positioned in image space via cq units (xl+), slide strip with thumbnails (lg+), "New · Collection 0N" eyebrow, real avg rating + product count, "Scroll to explore" cue (md+). Data: getHeroPicks() over the cached product list.
- Nav: search sits right after the logo (flex-1, max-w-md/lg) with a wide gap before the links; actions pushed right. Hero now 6 slides, 2 per category alternating W/E/M (new: apricot, aurora, lagoon, Unsplash stock). Second slide of a category shows its next best seller with a different name ("Popular pick"). Thumbs shrunk to w-16 with numbers; scroll cue hidden lg..xl where the strip reaches the centre.
