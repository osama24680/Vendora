# Full-screen Hero v2 (stock photos + floating glass navbar) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Swap the hero's AI images for edited stock photos, make the hero fill the whole viewport under a floating glass navbar, and collapse the header into that one pill.

**Architecture:** The existing `HeroShowcase` (v1, already built: crossfade, autoplay, pauses) keeps its logic; only its data, height and top offset change. `Navbar` becomes one sticky, rounded, blurred pill (blur on a sibling layer, no transforms) holding logo, search, nav links and actions; `AnnouncementBar` leaves the layout. The home hero uses a negative top margin to slide under the sticky pill.

**Tech Stack:** Next.js 16.4.6 App Router, React 19, Tailwind v4, `next/image`, sharp (scratch scripts).

**Spec:** `docs/superpowers/specs/2026-12-09-fullscreen-hero-design.md`

## Global Constraints

- **Never commit** (project CLAUDE.md). No test runner; gate = `npx tsc --noEmit` + `npx eslint <files>` + browser checks.
- Keep, don't delete: `AnnouncementBar.tsx` file and old `Hero` stay; AI webp files are replaced (approved).
- Slides: Crimson / Midnight / Emerald, ids as in the spec. Counter `01 / 03`, 6000 ms, crossfade 900 ms.
- Pill: `sticky top-3`, `mt-3`, height `h-16`, width `container`-like (max 96rem, side gap ≥ 0.75rem), `rounded-2xl`, translucent white + `backdrop-blur` on a sibling layer, no `transform` on header ancestors of the mobile drawer.
- Breakpoints: search `lg+`; Home/Shop/Brands `xl+`; Browse Categories `lg+`; mobile drawer button `< xl` (unchanged).

## Review Focus

1. Mobile drawer (375 px): opens full-screen above everything, not clipped to the pill.
2. Inner pages (`/products`, `/cart`, `/categories`): content starts below the pill, nothing hidden under it; `.page-hero` spacing still looks right.
3. Glass readability: nav text/icons readable over the bright Crimson photo and over white pages.
4. 1024–1279 px (lg, below xl): row fits on one line without overflow.
5. Hero top: no white gap between the window top and the photo on home; the photo sits behind the pill.

---

### Task 1: Stock photos into the project

**Files:** Replace `public/images/hero/{rose-womens,midnight-electronics,emerald-mens}.webp` with `crimson-womens.webp`, `midnight-electronics.webp`, `emerald-mens.webp` (from the scratchpad `stock-out/`, made by `grade.js` + the extend step).

- [ ] Copy the 3 graded files in; delete `rose-womens.webp` (AI). Overwrite the two others.
- [ ] Verify: sharp metadata 1920×1080 each.

### Task 2: Slide data v2

**Files:** Modify `app/_components/HeroShowcase/slides.ts`

**Interfaces:** `HeroSlide` unchanged.

- [ ] Crimson: eyebrow `Women's Fashion`, title `Crimson Edit`, text `Bold colour, easy fits, up to 30% off.`, watermark `FASHION`, image `/images/hero/crimson-womens.webp`, objectPosition `65% center`, text `text-[#fff4ee]`, cta `bg-[#fff4ee] text-[#7a1a10] hover:bg-white`, overlay dark-crimson left gradient (`from-[#5a0f08]/85 via-[#5a0f08]/45 to-transparent`, lighter on lg).
- [ ] Midnight: image path unchanged, objectPosition `70% center`, alt updated (photo, not AI).
- [ ] Emerald: text `Sharp layers and leather that lasts.`, objectPosition `60% center`, alt updated.
- [ ] Verify: tsc + eslint on the file.

### Task 3: HeroShowcase: full viewport, under the pill

**Files:** Modify `app/_components/HeroShowcase/HeroShowcase.tsx`

- [ ] Section height `h-svh min-h-[36rem]` and `-mt-[4.75rem]` (pill h-16 + mt-3) so it starts at the window top; replace the navbar-height comment accordingly.
- [ ] Text block gets top padding so it clears the pill (`pt-20`).
- [ ] Remove the "AI-generated image" pill.
- [ ] Verify: tsc + eslint.

### Task 4: Navbar pill + remove AnnouncementBar from the layout

**Files:** Modify `app/_components/Navbar/Navbar.tsx`, `app/layout.tsx`, `app/_components/Navbar/SearchBar.tsx` (width only), `app/_components/FeaturedProducts/FeaturedProducts.tsx` (`xl:scroll-mt-36` → drop, header is one row now)

- [ ] `layout.tsx`: stop rendering `<AnnouncementBar />` (remove import; keep the file).
- [ ] `Navbar.tsx`: header `sticky top-3 z-40 mt-3 px-3 sm:px-4`; inner pill `relative mx-auto flex h-16 max-w-[96rem] items-center gap-3 rounded-2xl px-3 lg:gap-5 lg:px-4`; blur layer = absolutely positioned sibling span inside the pill (`bg-white/65 backdrop-blur-xl backdrop-saturate-150 border border-white/60 shadow-[0_10px_40px_-12px_rgba(0,0,0,.35)] rounded-[inherit]`). Order: Logo, `<SearchBar />`, `<nav aria-label="Main">` (Browse Categories dropdown `hidden lg:flex`, Home/Shop/Brands `hidden xl:flex`), actions `ml-auto`. Delete the tier-2 rail and the delivery/support perks. Update the header comment.
- [ ] `SearchBar.tsx`: `max-w-xl flex-1` → `max-w-sm flex-1` (stays `hidden lg:flex`).
- [ ] Verify: tsc + eslint on all four files.

### Task 5: Browser checks (Review Focus)

- [ ] Dev server, `/` at 1440×900: photo reaches the window top behind the pill; slides 1–3 look right; autoplay/pause still work.
- [ ] 1100×800: nav row fits.
- [ ] 375×812: open the mobile menu, full-screen drawer.
- [ ] `/products` and `/cart`: content clears the pill.
- [ ] Report to Osama with screenshots; no commit.
