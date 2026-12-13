# UI, Styling and Accessibility

**Owns:** Tailwind tokens, RTL rules, fonts, images, assets, and accessibility.

## 1. Styling system

- Tailwind CSS v4 through `@tailwindcss/postcss`. There is **no**
  `tailwind.config` file. Tokens are in the `@theme inline` block of
  `src/app/globals.css`.
- Use semantic tokens, not raw hex (except when matching Figma exactly):
  `primary`, `primary-hover`, `primary-ghost`, `accent`, `ink`, `muted`, `subtle`,
  `line`, `line-soft`, `surface`, `surface-mid`, `success`, `success-soft`, `sale`,
  `sale-soft`. Shape tokens: `--radius-card`, `--shadow-card`, `--shadow-float`.
- Layout helpers: `container-page` (page width) and `card-surface` (card look).
- No UI component library and no CSS-in-JS. Do not add one.
- Primitives live in `src/shared/components/ui/` (button, icons, price, rating,
  headings). Domain components live in their feature.

## 2. RTL rules

- The app is RTL: `<html lang="fa" dir="rtl">`.
- Use logical utilities: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`,
  `text-start`, `text-end`. Never use `ml/mr/pl/pr/left/right` for
  direction-sensitive spacing.
- LTR data (phone, email, SKU, order code, tracking code, URLs) gets `dir="ltr"`.
- Directional icons (arrows, chevrons) must flip correctly in RTL.
- Persian copy is concise and natural, not machine-translated. Code identifiers,
  file names and comments about code stay in English.
- Numbers: `formatNumber` for counts, `formatPrice` / `formatToman` for money
  (`src/shared/lib/format.ts`). Money is an integer in Toman.
- Dates arrive as ISO from the API and are converted to Jalali only at render time.

## 3. Fonts

- Vazirmatn only. Loaded with `next/font/local` in the root layout from WOFF2
  files (weights 300, 400, 600, 700), `display: swap`.
- Do not add another font family or a new weight without a reason. The `.ttf`
  copies in `public/fonts` are unused (see [`known-gaps.md`](./known-gaps.md)).

## 4. Images and assets

- Use `next/image` for raster images, with `alt`, `sizes`, and `priority` only for
  the above-the-fold hero. The image config in `next.config.ts` serves AVIF and
  WebP with a 30-day minimum cache TTL.
- Assets come from Figma and live in `public/`. **Do not generate replacement
  images** and do not replace Figma assets.
- Icons are inline SVG components in `shared/components/ui/icons.tsx`, plus files
  in `public/icons`. Prefer the existing set.
- If the backend will serve images, add the remote host to `images.remotePatterns`
  in `next.config.ts`.
- Optional exact Figma exports: `node scripts/fetch-figma-assets.mjs` (needs a
  personal access token in `~/.figma-token`; see the script header). It writes to
  `public/images/banners/` and `public/images/products/dental-treat.png`.
  Three promo banners and the delivery banner are currently CSS recreations.

## 5. Accessibility checklist

- Skip link to `#main` and a single `<main id="main">`.
- One `<h1>` per page; headings in order.
- Every form control has an associated `<label>`; invalid fields use
  `aria-invalid` and `aria-describedby`; errors use `role="alert"`.
- Icon-only buttons have `aria-label`.
- Visible `:focus-visible` states, plus hover and disabled states.
- Respect `prefers-reduced-motion` (`globals.css` handles it; the
  `usePrefersReducedMotion` hook exists for JS animation).
- Sufficient colour contrast. The site is light-theme only.
- Keyboard access for menus, dialogs (`aria-modal`), the cart and filters.
- Meaningful `alt`; empty `alt` for decorative images.

## 6. Responsive and performance

- Verify at **390 px** and **1440 px** wide. No horizontal scroll.
- Server Components by default. Keep `"use client"` at the smallest boundary.
- React Compiler is on (`reactCompiler: true`). Do not add manual
  `useMemo`/`useCallback` just for speed unless profiling shows a need.
- No heavy dependencies. Do not pass large datasets as props to client
  components (the cart provider currently does; see [`known-gaps.md`](./known-gaps.md)).
