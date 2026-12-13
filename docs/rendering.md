# Rendering and Caching

**Owns:** how pages are rendered and cached (SSG, ISR, SSR, PPR, client), cache
invalidation, and the per-route table. Other docs link here instead of repeating it.

Hedwig runs Next.js 16.3 with `cacheComponents: true` (`next.config.ts`). That
changes the rendering model compared with older Next.js. The installed docs in
`node_modules/next/dist/docs/01-app/` are the authority. Start with
`01-getting-started/08-caching.md`, `09-revalidating.md` and
`02-guides/migrating-to-cache-components.md`.

## 1. The model in one minute

- **Partial Prerendering (PPR) is the default** once `cacheComponents` is on. The
  old `experimental.ppr` flag and `experimental_ppr` route export were removed.
  Do not add them.
- Each route is prerendered into a **static shell**. Anything that is cached
  (`"use cache"`) is part of the shell. Anything that needs request data or
  uncached data must sit inside a `<Suspense>` boundary (or the page must opt
  into dynamic rendering), and streams in at request time.
- Caching is explicit and opt-in: `"use cache"` + `cacheLife(...)` +
  `cacheTag(...)`. There is no implicit `fetch` caching.

## 2. Choosing a strategy

| You need | Use in Hedwig | Notes |
| --- | --- | --- |
| Fully static page, same for everyone, rarely changes | `"use cache"` + `cacheLife("max")` or `"days"`; `generateStaticParams` for dynamic segments | Info pages, legal pages |
| Shared content that updates periodically (**the ISR equivalent**) | `"use cache"` + `cacheLife("hours" \| "days")` + `cacheTag("catalog")` | Home, listing, product detail |
| Shared content that must update right after an admin edit | Tag it, then call `updateTag(tag)` in the Server Action (read-your-own-writes) or `revalidateTag(tag, profile)` elsewhere | See section 4 |
| Per-user or per-request content (SSR) | Read `cookies()`/`headers()` or call `connection()`; put it behind `<Suspense>` or in a dynamic layout | Account, login |
| Static shell with a dynamic hole (**PPR**) | Cached page body + `<Suspense fallback>` around the dynamic part | Default behaviour; no flag |
| Browser-only state | Client Component with `"use client"` at the smallest boundary | Cart, checkout draft, filters |

Rules:

1. Default to server rendering. Only add `"use client"` for interactivity.
2. **Never** put `"use cache"` on anything that reads user data (account, cart
   totals tied to a user, orders, payments, admin).
3. Every `"use cache"` scope gets an explicit `cacheLife(...)` and, for catalog
   data, `cacheTag("catalog")`. Call `cacheLife` in the same function that has the
   directive, not in a shared helper.
4. `cacheLife` and `cacheTag` cannot be called at module scope.
5. `params` and `searchParams` are Promises: `await` them.
6. Personalized pages must call `connection()` or read cookies. If a private route
   shows as static (`○`) in `pnpm build`, that is a data leak.

Preset `cacheLife` profiles: `seconds`, `minutes`, `hours`, `days`, `weeks`,
`max`. Pick by how often the content really changes. Hedwig uses `hours` for
catalog lists and `days` for product detail.

## 3. What each route does today

Verified against `src/` on 2026-12-13.

| Route | Rendering | Mechanism |
| --- | --- | --- |
| `/` | Cached, hourly | `"use cache"` in `src/app/page.tsx`, `cacheLife("hours")`, `cacheTag("catalog")` |
| `/products` | Cached, hourly | Same pattern in `src/app/products/page.tsx`; filters run client-side after the server renders all products |
| `/product/[slug]` | SSG + cached, daily | `generateStaticParams`, `"use cache"`, `cacheLife("days")`, `cacheTag("catalog")`, `generateMetadata` |
| `/info/[slug]` | SSG | `generateStaticParams` |
| `/cart` | Server page + client view | Server fetches `getCatalog()` (cached function); `CartView` reads `localStorage` |
| `/checkout`, `/checkout/payment` | Static shell + client | Draft in `localStorage` |
| `/login` | Dynamic | `await connection()`, `export const instant = false` |
| `/account/*` | Dynamic, private | `await connection()` in `src/app/account/layout.tsx`, `instant = false`, `proxy.ts` auth guard |
| `/admin/*` | Dynamic, private | `instant = false` in the layout and two detail pages. **No auth guard yet**, see [`known-gaps.md`](./known-gaps.md) |
| `/api/auth/[...nextauth]` | Route handler | NextAuth |

Function-level caching lives in `src/features/catalog/catalog.api.ts`:
`getCatalog` (hours), `getProduct` (days), `getRelatedProducts` (days), all tagged
`catalog`.

`instant = false` opts a segment out of Next's instant-navigation validation (a
dev-time check). It does **not** make a route dynamic by itself. See
`01-app/03-api-reference/03-file-conventions/02-route-segment-config/instant.md`.

## 4. Invalidation

| Situation | Call | Where it may run |
| --- | --- | --- |
| User just changed shared data and must see it immediately | `updateTag("catalog")` | **Server Actions only** |
| Backend webhook or any non-action context | `revalidateTag("catalog", "max")` | Server Actions, Route Handlers |
| Refresh one private path after a mutation | `revalidatePath("/account/profile")` | Server Actions, Route Handlers |

- `revalidateTag` takes **two arguments** in this Next.js version:
  `revalidateTag(tag, profile)`. The single-argument form is deprecated. Check
  `04-functions/revalidateTag.md` before using it.
- Today only `revalidatePath` is used (in `account.actions.ts`). `updateTag` and
  `revalidateTag` are not used yet because there is no backend or admin mutation
  that changes the catalog.
- When admin mutations are wired to a real backend, call `updateTag("catalog")`
  after product, category or brand changes.

## 5. Legacy options

The Pages Router and older App Router options (`getStaticProps`,
`getServerSideProps`, `export const revalidate`, `export const dynamic`,
`experimental_ppr`, `fetch(..., { next: { revalidate } })`) are **not used** in
this repo. Do not introduce them. Before using any route segment config, read
`02-guides/migrating-to-cache-components.md`, which explains what replaced each
one.

`incremental-static-regeneration-cache-components.md` describes serving an App
Shell for params not listed in `generateStaticParams`. It needs the
`partialPrefetching` config, which is **not enabled** here. Enabling it is a
project decision, not a docs fix.

## 6. Checklist when adding or changing a route

- [ ] Is the content the same for everyone? If yes, cache it with an explicit
      `cacheLife` and a tag. If no, make it dynamic and keep it out of the cache.
- [ ] Dynamic segment with a known set of values? Add `generateStaticParams`.
- [ ] Anything that streams in is wrapped in `<Suspense>` with a fallback.
- [ ] Private routes are `noindex` (see [`seo.md`](./seo.md)) and in `robots.ts`.
- [ ] `pnpm build` output: public catalog routes are static, private routes are
      dynamic (`ƒ`).
- [ ] After a mutation, the right tag or path is invalidated, and nothing more.
