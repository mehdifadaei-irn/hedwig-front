# Known Gaps

**Owns:** places where the code does not yet follow the rules in these docs.

The rules in `AGENTS.md` and `docs/` describe the **target**. This file lists where
the code differs. **AI tools must follow the rule, not copy the current pattern.**
If you fix a gap, delete its entry in the same change. If you find a new one, add
it.

Last verified against `src/`: 2026-12-13.

## Security

| # | Gap | Rule | Do not |
| --- | --- | --- | --- |
| S1 | `/admin/*` is not covered by the `src/proxy.ts` matcher (`/account/:path*` only) and has no role check. | Admin authorization is checked server-side on every page and action. | Treat admin pages as protected, or add admin mutations without a guard. |
| S2 | OTP request/attempt limits use in-memory `Map`s in `auth.actions.ts`. | Rate limits must survive restarts and work across instances. | Rely on them in production or copy the pattern. |
| S3 | `auth.server.ts` has a development fallback for `AUTH_SECRET`. | Production always sets a real secret. | Deploy without `AUTH_SECRET`. |
| S4 | `devCode` is returned by the OTP action outside production. | The real OTP is never returned to the client. | Keep it once the backend OTP exists. |
| S5 | No Content-Security-Policy. | Add a CSP before launch. | Add inline scripts without thinking about CSP. |

## Data and money

| # | Gap | Rule | Do not |
| --- | --- | --- | --- |
| D1 | Cart and checkout totals are computed in the browser (`shared/lib/pricing.ts`, `localStorage`). | Money is integer Toman and order totals are computed server-side. | Trust client totals for real orders or payments. |
| D2 | Only account has a mock/HTTP adapter switch. Catalog, admin and checkout read mocks directly. | Every service has an interface, a mock, and an HTTP implementation. | Assume `HEDWIG_API_URL` switches catalog or admin. |
| D3 | `features/catalog/index.ts` re-exports mock data (`products`, `catalogProducts`), and `sitemap.ts` and the root layout use it. | Public surfaces export APIs, not mock data. | Import mock data in new code; use the catalog API. |
| D4 | The root layout passes the whole catalog to `CartProvider`, serializing it into every page. | Do not pass large datasets to client components. | Pass more data through the provider. |
| D5 | Cart seeds demo lines (`seedLines`) for new visitors. | New users start with an empty cart. | Rely on the seeded cart. |
| D6 | Payment (`zarinpal`/`card`) is a local radio state with no gateway call. | Mark an order paid only after server-side verification. | Mark paid from a browser callback. |
| D7 | `api-contract.md` is a design contract; the code implements only parts of the account part. | The docs and code should agree. | Assume an endpoint exists because it is documented. |

## SEO and rendering

| # | Gap | Rule | Do not |
| --- | --- | --- | --- |
| E1 | `SITE_URL` is hardcoded to `https://hedwig.com` in `shared/lib/seo.ts`. | Read it from configuration. | Hardcode the domain anywhere else. |
| E2 | `sitemap.ts` sets `lastModified` to `new Date()` for every entry. | Use real modification dates. | Copy the pattern for new entries. |
| E3 | The default OG image is the 2880x600 hero banner; product pages use `og:type` `website`. | Use 1.91:1 images and `product` type where it applies. | Reuse the hero as an OG image. |
| E4 | No `loading.tsx` and no `global-error.tsx`. | Handle loading and error states for data routes. | Assume streaming fallbacks exist. |
| E5 | Mixed caching pattern: some pages cache at page level (`/`, `/products`, `/product/[slug]`), others only through cached functions (`/cart`). | One explicit strategy per route, see [`rendering.md`](./rendering.md). | Add caching without `cacheLife` and a tag. |

## Code and tooling

| # | Gap | Rule | Do not |
| --- | --- | --- | --- |
| C1 | No tests, CI, analytics or error monitoring. | See [`testing-and-quality.md`](./testing-and-quality.md). | Claim something is tested without running it. |
| C2 | JSON-LD is rendered with `dangerouslySetInnerHTML` and a repeated `biome-ignore`. | A shared helper component should own it. | Copy the `biome-ignore` into new pages; reuse `jsonLdScript`. |
| C3 | `src/features/admin/components/product-form.tsx` uses a raw `<img>`. | Use `next/image`. | Use raw `<img>` elsewhere. |
| C4 | Unused assets: `.ttf` fonts in `public/fonts`, and default Next.js SVGs (`file`, `globe`, `next`, `vercel`, `window`). | No dead assets. | Reference them. |
| C5 | `tsconfig` targets ES2017. | Works with Next.js 16, but is lower than needed. | Rely on newer syntax being downleveled in a surprising way. |
| C6 | Validation is hand-written guards (for example `isValidIranMobile`). | Validate at every boundary. | Skip validation because no schema library exists. |
| C7 | `axios` and `@tanstack/react-query` are approved but not installed. No client query, `QueryProvider`, or Route Handler other than `/api/auth` exists. | [`client-data-fetching.md`](./client-data-fetching.md) is the target design. | Import `axios` or `@tanstack/react-query` before they are installed, or call the backend from the browser. |
