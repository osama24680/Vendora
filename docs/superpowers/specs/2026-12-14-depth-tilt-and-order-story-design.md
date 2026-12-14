# Depth tilt (Quick View) + order story (receipt → box) — short design

Approved by Osama in chat on 2026-12-14 ("ماشي ابدأ").

## Why
Portfolio "wow" moments that sit next to the bag-fly and fitting room: the
product photo feels like a real object, and placing an order feels like a
package leaving the store.

## Goals
1. **Depth tilt.** In Quick View the main photo tilts with the pointer and
   shifts by real depth (near parts move more than far parts).
2. **Order story.** After a new order: a receipt prints line by line (items,
   total, a PAID / CASH ON DELIVERY stamp), folds into a Vendora box, the flaps
   close, tape runs across, the box lifts away. Skip button; Esc skips too.

## Non-goals / anti-goals
- No new runtime dependency, no AI model downloaded by visitors.
- Must never break the bag-fly (it reads the `data-cart-image` photo) or
  block the user from the orders list.
- No motion for `prefers-reduced-motion`; no tilt on touch-only devices.
- The story never replays for the same order.

## Approaches considered (depth)
- **A. Depth maps precomputed once (chosen).** A dev-only Node script runs
  Depth Anything (small) via `@huggingface/transformers` over the catalogue and
  writes `public/depth/<productId>.webp`. The page renders a small raw-WebGL
  displacement shader. Fast for visitors; maps go stale only if Route adds
  products (re-run the script).
- B. Run the model in the browser on open: ~25 MB first download, slow. Rejected.
- C. Fake depth from the cut-out silhouette only: cheap but flat. Kept as the
  **fallback** when a product has no map (plain CSS 3D tilt).

## Design
- `DepthTilt` client component: a `<canvas>` overlaid on the Quick View image
  (the `next/image` stays underneath, untouched, so bag-fly still finds it).
  Starts only after the image and map load; on WebGL failure or missing map
  it falls back to a CSS `rotateX/rotateY` tilt of the wrapper.
  Only for the cover photo (maps are made for `imageCover`).
- `scripts/depth-maps.mjs`: fetches all products, downloads each
  `imageCover`, runs `depth-estimation`, saves a 256px grayscale WebP, writes
  `public/depth/index.json` (list of ids that have maps).
- `OrderStory`: plain DOM + Web Animations like `bagFlight.ts`.
  Mounted by `/allorders` with the newest order; it plays when that order is
  younger than 10 minutes and its id is not in `localStorage["vendora:seen-orders"]`.
  Covers both cash (router.push) and card (Stripe returns to /allorders).

## Left to the builder
Exact timings, paper/box colours (use the site palette), receipt typography.
