<div align="center">

# vendora<span>.</span>

**Everything you love, one cart.**

A full e-commerce storefront for fashion, electronics, beauty and everyday essentials,
built with Next.js 16, React 19 and TypeScript on the Route e-commerce API.

**Live demo:** [vendora-eg.vercel.app](https://vendora-eg.vercel.app)

</div>

---

## About the project

Vendora started as **FreshCart**, a clone of a grocery-store design in Figma. Once every
feature worked, the whole visual layer was redesigned to give the store its own identity:
a general e-commerce brand, not a grocery shop. **The features did not change.** Only the
design changed: colors, type, icons, layout and the grid.

| | Before (FreshCart) | After (Vendora) |
| --- | --- | --- |
| Feel | Grocery, "fresh from the farm" | Modern multi-category store |
| Colors | Tailwind green | **Ink & Coral** (deep navy + warm coral, with an indigo accent) |
| Type | Exo | **Sora** for headings + **Inter** for body text |
| Logo | Green cart outline (SVG image) | Coded mark: a shopping bag whose front is a "V" |
| Icons | Lucide, 2px stroke, fruit & vegetable art | Lucide at a 1.75px stroke, with fashion and tech art |
| Layout | Full-width green slider, single-row navbar | Bento hero, two-tier header, inset "ink card" page headers |
| Grid | Default Tailwind container (up to 1536px) | One page grid: 1344px max with fluid 16 to 40px gutters |

## Brand identity

### Colors

| Token | Value | Used for |
| --- | --- | --- |
| `primary-500` | `#ff5a36` | Coral: highlights, badges, discount tags |
| `primary-600` | `#e03c18` | Coral: main buttons and links (passes contrast on white) |
| `gray-900` / `gray-950` | `#0f1426` / `#070a17` | Ink: cart button, footer, page headers, dark sections |
| `gray-50…800` | Cool "ink" grays | Text, borders, surfaces |
| `iris-500` | `#5b5bf7` | Secondary accent: order badge, compare, tech touches |

The `gray-*` scale is re-mapped in `app/globals.css`, so every existing `text-gray-*`
and `bg-gray-*` class picks up the new cool tone without touching the components.

### Typography

- **Sora** (600 to 800): every `h1` to `h4`, prices and the logo. A geometric, confident font.
- **Inter**: body text, forms and labels. Very readable at small sizes.

Both load through `next/font/google` in `app/layout.tsx`.

### Shape and depth

- Radius scale: buttons `rounded-xl`, cards `rounded-3xl`, image "stages" `rounded-2xl`.
- Shadows are tinted with ink, never pure black: `shadow-soft` (resting) and `shadow-lift` (hover).
- Every animation runs under `motion-safe:`, so the site respects the reduced-motion setting.

## Layout and grid

- **Page grid:** `container` is overridden in `globals.css`. It is up to `84rem` (1344px) wide, with
  `clamp(1rem, 3vw, 2.5rem)` padding on each side.
- **Header:** two tiers. Tier 1 holds the logo, search and actions. Tier 2 (desktop only) is a
  navigation rail with the "Browse Categories" menu and store perks.
- **Home:** a bento hero (slider plus two category tiles), a promises ticker, category tiles in
  a 5-column grid, asymmetric deal banners (7/12 + 5/12), the product grid and the Vendora Club
  section.
- **Inner pages:** the `.page-hero` class turns each page header into an inset ink card that
  lines up with the page grid.
- **Footer:** a contact band, link columns and a giant outlined "vendora" wordmark.

## Features

- **Shop:** filters by category, brand and price, plus sorting, search, pagination, and grid or list view. Filters live in the URL.
- **Product details:** gallery, tabs, reviews and similar products
- **Cart:** a drawer that slides in, quantity steppers, a free-shipping progress bar and checkout (cash or Stripe)
- **Wishlist and compare:** compare up to 4 products side by side
- **Account:** sign up, log in, forgot or reset password, profile, change password, addresses and order history
- **SEO:** metadata on every page, Open Graph images, and `noindex` on private pages
- **Errors:** a custom 404, an error boundary and a global error page

## Technical highlights

- **Server-side caching:** read requests use `"use cache"` with `cacheLife`. A wrapper outside the
  cache catches errors, so failed requests are never cached.
- **Streaming:** every data-dependent section loads inside `Suspense`.
- **Server actions:** cart, wishlist, orders, addresses and the user account all go through `"use server"` actions.
- **Auth:** NextAuth v4 with credentials providers. `proxy.ts` protects private routes.
- **Forms:** react-hook-form + zod + shadcn `Field`.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui, tw-animate-css |
| UI | Base UI, Embla Carousel, Lucide icons, react-hot-toast |
| Forms | react-hook-form, zod |
| Auth | NextAuth v4 |
| Data | [Route e-commerce API](https://ecommerce.routemisr.com) |

## Getting started

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root:

   ```bash
   NEXTAUTH_URL=http://localhost:3000
   Next_AUTH_SECRET=any-long-random-string
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

Then open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server |
| `npm run build` | Creates a production build |
| `npm run start` | Runs the production build |
| `npm run lint` | Runs ESLint |

## Project structure

```text
services/       Read services (*.service.ts) and server actions (services/actions)
app/            Routes, layouts and pages
app/_components Shared UI: Logo, Navbar, Hero, ProductCard, Footer...
components/ui   shadcn/ui components
interfaces/     Shared TypeScript interfaces
types/          Shared TypeScript types and zod schema types
lib/            Utilities
proxy.ts        Route protection (replaces middleware in Next 16)
```

## Contributing

Want to help? Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Contributors

| | Name | Role |
| --- | --- | --- |
| <img src="https://github.com/osama24680.png" width="48" alt="" /> | [**Osama**](https://github.com/osama24680) | Creator, front-end development and the Vendora redesign |

Want to be on this list? See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- Original layout: the FreshCart Figma design
- Data: [Route Academy e-commerce API](https://ecommerce.routemisr.com)
- Icons: [Lucide](https://lucide.dev)
