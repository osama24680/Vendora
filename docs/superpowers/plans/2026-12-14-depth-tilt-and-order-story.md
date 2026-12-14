# Depth Tilt + Order Story Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Depth-aware tilt on the Quick View cover photo, and a receipt → box animation after a new order.

**Architecture:** Depth maps are made once by a dev script and served from `public/depth/`; a client `DepthTilt` canvas overlays the existing image. `orderStory.ts` is plain DOM + Web Animations (same style as `BagFly/bagFlight.ts`), started by a tiny client component on `/allorders`.

**Tech Stack:** Next.js 16, React 19, raw WebGL 1, Web Animations API, `@huggingface/transformers` + `sharp` (devDependencies, script only).

**Spec:** `docs/superpowers/specs/2026-12-14-depth-tilt-and-order-story-design.md`

## Global Constraints
- No new runtime dependency; visitors never download a model.
- `next/image` with `data-cart-image` in QuickView stays untouched (bag-fly).
- `prefers-reduced-motion: reduce` → no tilt, no story. Touch-only (`(hover: none)`) → no tilt.
- Story plays once per order id (`localStorage["vendora:seen-orders"]`), only if order age < 10 min.
- Project has no unit-test runner; verification = `npm run lint`, `npm run build`, built-in browser.

## Review Focus
- Product with no depth map → CSS tilt fallback, no console error.
- WebGL unavailable / context lost → fallback, image still visible.
- Switching thumbnails in Quick View → tilt only on cover; other photos show plain.
- Stripe return with old order (> 10 min) or already seen → no story.
- Esc / Skip mid-animation → overlay removed, focus returns to the page, orders list usable.

---

### Task 1: Depth-map script + maps
**Files:** Create `scripts/depth-maps.mjs`; output `public/depth/<id>.webp`, `public/depth/index.json`; modify `package.json` (devDeps + `"depth": "node scripts/depth-maps.mjs"`).
- [ ] Install `@huggingface/transformers sharp` as devDependencies.
- [ ] Script: page through `https://ecommerce.routemisr.com/api/v1/products?limit=50&page=N`, run `pipeline("depth-estimation","onnx-community/depth-anything-v2-small")` on each `imageCover`, resize to max 256px grayscale WebP (near = white), skip ids already present, write `index.json` = sorted id array.
- [ ] Run `npm run depth`; expect one file per product and an index.
- [ ] Commit.

### Task 2: DepthTilt component
**Files:** Create `app/_components/ProductCard/DepthTilt.tsx`; modify `QuickView.tsx` (wrap cover image).
**Interfaces:** `DepthTilt({ productId: string; src: string; active: boolean; children: ReactNode })`.
- [ ] Load `/depth/index.json` once (module cache). If id present and WebGL ok: canvas over children, fragment shader offsets uv by `(depth - 0.5) * tilt * 0.035`, pointer-driven with eased spring; else CSS `perspective` rotate ±8°.
- [ ] Image goes into WebGL through `/_next/image?url=…&w=640&q=80` (same origin, no CORS).
- [ ] `active` = cover photo shown; guards for reduced motion / hover:none.
- [ ] Lint + build; browser check on a product with and without map. Commit.

### Task 3: Order story
**Files:** Create `app/_components/OrderStory/orderStory.ts`, `app/_components/OrderStory/OrderStory.tsx`; modify `app/allorders/page.tsx`.
**Interfaces:** `playOrderStory(order: IStoryOrder): Promise<void>`; `IStoryOrder = { id: number; items: {title:string; count:number; price:number}[]; total: number; method: "cash"|"card"; isPaid: boolean }`. `<OrderStory order={IOrder | undefined} />` checks age + seen, marks seen, calls play.
- [ ] Receipt prints (height grows, lines appear), stamp lands, receipt folds into box, flaps close, tape, box lifts off; Skip button + Esc; `role="status"` text for screen readers.
- [ ] Lint + build; browser check by forcing a story (`?story=1` dev-only param on /allorders that ignores age/seen). Commit.
