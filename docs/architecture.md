# Architecture & Coding Standards

**Status:** target conventions for all new work. The current tree is partially
migrated; use the mapping at the end to move code incrementally.

## 1. Principles

1. **Routes are thin.** Files under `src/app` only compose layouts/pages, define
   metadata, read route params, and call feature APIs. No business logic, no
   large JSX blocks, no direct `fetch`.
2. **One feature = one folder.** Types, constants, API calls, server actions,
   hooks, utilities, and components for a feature live together.
3. **Shared means truly shared.** Only code used by two or more features goes to
   `src/shared`. Never preemptively "share" a one-off.
4. **Server by default.** Data fetching and secrets stay on the server. Add
   `"use client"` only for interactivity, browser APIs, or local state.
5. **One source of truth per type.** API DTOs live in the feature's `types.ts`;
   UI-only view models are derived, never duplicated.
6. **Mock and real adapters are interchangeable.** Every service has a typed
   interface, a mock implementation, and an HTTP implementation selected by
   environment variables.
7. **No new dependencies without a measured reason.** The project intentionally
   avoids UI/state/data libraries.

## 2. Target directory structure

```text
src/
├─ app/                         # Routing layer only (Next.js App Router)
│  ├─ layout.tsx
│  ├─ page.tsx
│  ├─ products/
│  │  ├─ page.tsx
│  │  └─ ...
│  ├─ product/[slug]/page.tsx
│  ├─ cart/page.tsx
│  ├─ checkout/
│  ├─ account/
│  │  ├─ layout.tsx
│  │  ├─ page.tsx
│  │  ├─ orders/[id]/page.tsx
│  │  └─ ...
│  ├─ admin/
│  ├─ login/page.tsx
│  ├─ info/[slug]/page.tsx
│  ├─ robots.ts
│  └─ sitemap.ts
│
├─ features/                    # Domain modules
│  ├─ account/
│  │  ├─ account.api.ts         # server-only data access (mock + HTTP)
│  │  ├─ account.actions.ts     # "use server" mutations
│  │  ├─ account.types.ts       # DTOs + view types
│  │  ├─ account.constants.ts   # menu items, status labels, storage keys
│  │  ├─ account.utils.ts       # pure helpers (mapping, validation)
│  │  ├─ account.hooks.ts       # "use client" hooks (only if needed)
│  │  ├─ components/
│  │  │  ├─ account-sidebar.tsx
│  │  │  ├─ favorite-card.tsx
│  │  │  └─ ...
│  │  ├─ index.ts               # server-safe public surface
│  │  └─ client.ts              # "use client" public surface (optional)
│  │
│  ├─ admin/
│  ├─ auth/
│  ├─ cart/
│  ├─ catalog/
│  ├─ checkout/
│  ├─ home/
│  └─ orders/
│
├─ shared/                      # Cross-feature primitives
│  ├─ api/
│  │  ├─ http.ts                # fetch wrapper, envelope parsing, ApiError
│  │  ├─ cookies.ts             # access/refresh cookie helpers
│  │  └─ query.ts               # query-string builder (optional)
│  ├─ components/
│  │  ├─ ui/                    # button, price, icons, rating, headings
│  │  └─ layout/                # header, footer, breadcrumbs, search
│  ├─ hooks/
│  ├─ lib/                      # format, pricing, seo, dates, env
│  ├─ types/                    # truly global types (ID, Paginated, ApiError)
│  ├─ constants/                # provinces, site config
│  └─ styles/                   # globals.css only if moved
└─ styles/                      # optional; keep app/globals.css for now
```

> **"All feature files in one place"** means one **folder** per feature, with one
> responsibility per file and a single public entry (`index.ts` / `client.ts`).
> Do **not** put server-only API code and client hooks into the same physical
> file: it breaks the server/client boundary and can leak secrets into the
> browser bundle.

### Feature template

```text
features/<feature>/
  <feature>.types.ts
  <feature>.constants.ts
  <feature>.utils.ts
  <feature>.api.ts          # server-only; imports "server-only"
  <feature>.actions.ts      # "use server"; mutations + revalidation
  <feature>.hooks.ts        # "use client"; UI state only
  components/*.tsx
  index.ts                  # server-safe exports only
  client.ts                 # "use client" barrel for client consumers
```

Rules:

- `index.ts` **must not** re-export `hooks.ts`, client components, or anything
  that imports `window`/React state. That would pull client code into server
  graphs and vice versa.
- `client.ts` starts with `"use client";` and re-exports hooks + interactive
  components.
- `index.ts` exports types, constants, server APIs, and server actions.
- Route files import from `@/features/<feature>` (server) or
  `@/features/<feature>/client` (client components).

## 3. Import boundaries

Allowed direction:

```text
app → features → shared
app → shared
feature A → feature B (only via B/index.ts or B/client.ts)
shared → shared
```

Forbidden:

- `shared` importing from `features`.
- A feature importing another feature's internal file
  (`@/features/cart/store` instead of `@/features/cart`).
- Client components importing `*.api.ts` or any `server-only` module.
- `app` files importing `src/lib/*` internals after the migration.
- Duplicating a DTO that already exists in a feature's `types.ts`.

If two features need the same logic, move it to `shared` only when it is generic
(formatting, HTTP, dates, UI primitives). Domain logic that is shared by two
features should usually become a third feature.

## 4. Naming conventions

| Item | Convention | Example |
| --- | --- | --- |
| Files/folders | kebab-case | `account-sidebar.tsx`, `favorite-card.tsx` |
| Feature files | `<feature>.<role>.ts` | `catalog.api.ts`, `cart.hooks.ts` |
| Components | PascalCase, named export | `export function AccountSidebar()` |
| Hooks | `use` prefix, camelCase | `useCart`, `useAddressForm` |
| Functions/variables | camelCase | `formatPrice`, `selectedBrands` |
| Types/interfaces | PascalCase | `AccountOrder`, `ApiError` |
| Constants | camelCase for maps, SCREAMING_SNAKE for env/storage keys | `accountOrderStatusMeta`, `CHECKOUT_STORAGE_KEY` |
| Booleans | `is`/`has`/`can`/`should` | `isDefault`, `hasStock` |
| Event handlers | `handleX` or verb | `handleSubmit`, `removeAddress` |
| Tailwind tokens | existing semantic tokens | `text-ink`, `bg-primary`, `border-line` |

- No default exports except Next.js files that require them
  (`page.tsx`, `layout.tsx`, `error.tsx`, `not-found.tsx`, `robots.ts`,
  `sitemap.ts`, `manifest.ts`, `next.config.ts`).
- Prefer `type` aliases for data shapes; use `interface` only for contracts meant
  to be implemented (`AccountBackend`).
- Avoid `any`. Use `unknown` at boundaries and narrow explicitly.

## 5. Coding style

Enforced by Biome (`pnpm lint`):

- 2-space indentation, double quotes, semicolons, trailing commas.
- Imports organized automatically (`biome check --write`).
- `@/*` path alias for `src/*`; avoid long relative chains.
- Keep components under ~200 lines; extract subcomponents when a file grows.
- Early returns for loading/empty/error states.
- Explicit return types on exported server functions are encouraged.
- Comments explain **why**, not **what**. Persian comments are acceptable for
  domain rules; code identifiers stay English.
- No dead code, no commented-out blocks, no `console.log` in committed code.

### TypeScript

- `strict: true`. Never silence with `@ts-ignore`; use `@ts-expect-error` with a
  reason only if unavoidable.
- Validate external input (API responses, URL params, form payloads) at the
  boundary. Prefer small hand-written guards; add `zod` only if validation grows
  beyond a few endpoints.
- Server Actions return a discriminated result:
  `{ ok: true; ... } | { ok: false; message: string; fields?: Record<string,string> }`.

### React

- Server Components by default.
- `"use client"` at the top of the smallest possible module.
- No `useEffect` for initial data fetching; fetch on the server.
- Use `useTransition` for Server Action calls and pending UI.
- Derive state instead of syncing it with effects where possible.
- Keys must be stable and unique; never use array index for reorderable lists.
- Use `<Link>` for navigation, `<Image>` for raster assets.

## 6. Styling

- Tailwind CSS 4 with tokens defined in `src/app/globals.css`.
- Use semantic tokens, not raw hex, except when matching Figma exactly:
  `primary`, `primary-hover`, `primary-ghost`, `accent`, `ink`, `muted`,
  `subtle`, `line`, `line-soft`, `surface`, `surface-mid`, `success`,
  `success-soft`, `sale`, `sale-soft`.
- RTL first: use logical utilities `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`,
  `end-*`, `text-start`, `text-end`. Never use `ml/mr/pl/pr/left/right` for
  direction-sensitive spacing.
- LTR content (phone, email, SKU, order code, tracking code) gets `dir="ltr"`.
- Cards: `card-surface`; containers: `container-page`.
- Interactive elements need visible `:focus-visible`, disabled states, and
  `aria-*` labels when the text is not descriptive.
- Test at 390px and 1440px wide; no horizontal scroll.
- Persian typography: Vazirmatn only; do not add another font.
- Numbers: `formatNumber` for counts, `formatPrice`/`formatToman` for money.

## 7. Data fetching, caching, and rendering

| Surface | Strategy |
| --- | --- |
| Home, `/products`, product detail | `"use cache"` + `cacheLife` + `cacheTag("catalog")`; static/ISR |
| Product detail params | `generateStaticParams` for known slugs |
| Cart, checkout, payment | Static shell + client state (`localStorage`) |
| Account | Dynamic (`connection()`), personalized, `noindex` |
| Admin | Dynamic, `noindex`, separate shell |
| Auth | Client form + server session; `noindex` |
| Info pages | Static/SSG |

Rules:

- Catalog reads go through `features/catalog/api.ts` (currently
  `src/lib/data.ts`), never direct `fetch` in a page.
- Personalized reads must call `connection()` or read cookies so Cache Components
  never serves one user's data to another.
- Mutations use Server Actions and `revalidatePath`/`revalidateTag`.
- Do not cache account, cart, order, payment, or admin responses.
- When the backend arrives, catalog webhooks can call `revalidateTag("catalog")`.

## 8. State management

- **Server state:** React Server Components + Server Actions. No global client
  cache library.
- **Cart:** React context + `localStorage` (`hedwig:cart:v1`). Keep the storage
  parser defensive.
- **Checkout draft:** `localStorage` (`hedwig:checkout:v1`).
- **Auth UI hint:** `localStorage` (`hedwig:auth:v1`) may exist, but the real
  session is the httpOnly cookie. Never trust localStorage for authorization.
- **Filters:** URL query params are the source of truth; update with
  `history.replaceState` (as `CatalogBrowser` does).
- **Toasts:** local state with a timeout; no toast library.

## 9. Errors and UX states

Every data-driven screen must handle:

1. **Loading** — skeleton or server-rendered placeholder.
2. **Empty** — explanation + primary action.
3. **Error** — Persian message, retry path, no raw stack traces.
4. **Unauthorized** — redirect to `/login?next=...` (to be implemented).
5. **Offline/unavailable storage** — fail gracefully (existing cart/checkout do).

Server Actions must:

- Catch expected errors and return `{ ok: false, message }`.
- Log unexpected errors server-side with enough context (no secrets).
- Revalidate only the paths/tags that changed.

## 10. SEO and accessibility

- Public catalog pages: full metadata, canonical, Open Graph, JSON-LD.
- Personalized/transactional pages: `robots: { index: false, follow: false }` and
  `robots.ts` disallow rules.
- One `<h1>` per page; hierarchical headings.
- Images: meaningful `alt`, empty `alt` for decorative icons.
- Forms: associated `<label>`, `aria-invalid`, `aria-describedby`, `role="alert"`.
- Icon-only buttons: `aria-label`.
- Respect `prefers-reduced-motion` (already handled in `globals.css`).

## 11. Security

- Secrets only in server-only modules (`*.api.ts`, route handlers, actions).
- Never prefix secrets with `NEXT_PUBLIC_`.
- Auth token in httpOnly, `Secure`, `SameSite=Lax` cookie; not readable by JS.
- Admin authorization must be checked server-side on every admin page/action,
  not only by hiding UI.
- Sanitize rich product descriptions and review text before rendering HTML.
- Validate uploads server-side (mime, size, dimensions); never trust file names.
- Use CSRF protection or strict same-site cookie + origin checks for mutations.

## 12. Testing and verification

No automated test suite exists yet. Before handing work off:

```bash
pnpm lint
pnpm build
```

Manual smoke test:

- `/`, `/products`, `/product/[slug]`, `/cart`, `/checkout`,
  `/checkout/payment`, `/login`, `/account/*`, `/admin/*`.
- 390×844 and 1440×900 viewport screenshots.
- Browser console: zero errors/warnings.
- Server log: no unhandled rejections.

When tests are added, prefer:

- Unit tests for `shared/lib` (format, pricing, quote math).
- Contract tests for API adapters against a mock server.
- Playwright for checkout, login, account mutations, admin CRUD.

## 13. Current → target migration map

| Current location | Target |
| --- | --- |
| `src/components/ui/*` | `src/shared/components/ui/*` |
| `src/components/layout/*` | `src/shared/components/layout/*` |
| `src/components/account/*` | `src/features/account/components/*` |
| `src/components/admin/*` | `src/features/admin/components/*` |
| `src/components/auth/*` | `src/features/auth/components/*` |
| `src/components/cart/*` | `src/features/cart/components/*` |
| `src/components/catalog/*` | `src/features/catalog/components/*` |
| `src/components/checkout/*` | `src/features/checkout/components/*` |
| `src/components/home/*` | `src/features/home/components/*` |
| `src/components/product/*` | `src/features/catalog/components/*` (or `features/product/*`) |
| `src/lib/catalog.ts` (types + data) | `features/catalog/types.ts` + `catalog.mock.ts` |
| `src/lib/data.ts` | `features/catalog/api.ts` |
| `src/lib/cart-store.tsx` | `features/cart/store.tsx` (+ hooks) |
| `src/lib/checkout.ts` | `features/checkout/types.ts` + `constants.ts` + `utils.ts` |
| `src/lib/account-types.ts` | `features/account/types.ts` |
| `src/lib/account-service.ts` | `features/account/api.ts` + `mock.ts` |
| `src/app/account/actions.ts` | `features/account/actions.ts` |
| `src/lib/admin-types.ts` | `features/admin/types.ts` |
| `src/lib/admin-data.ts` | `features/admin/mock.ts` |
| `src/lib/format.ts`, `pricing.ts`, `seo.ts` | `src/shared/lib/*` |
| `src/lib/recently-viewed.ts` | `src/features/catalog/recently-viewed.ts` |
| `src/app/*` | stays (routes only) |

### Migration phases

1. **Shared extraction** — move generic UI and libs; update imports; zero
   behaviour change.
2. **Catalog + account** — the highest-value domains; add `index.ts`/`client.ts`.
3. **Cart + checkout** — keep localStorage behaviour, extract pure totals helpers.
4. **Admin + auth** — move mock managers and forms.
5. **Cleanup** — delete `src/lib` and `src/components` leftovers; run lint/build.
6. **Backend wiring** — implement HTTP adapters domain by domain; keep mocks.

Never combine a large folder move with a behaviour change. One phase per PR/commit.

## 14. Definition of done

- [ ] Feature code lives in its feature folder; no new files in `src/lib`.
- [ ] Types are defined once; inputs validated at the boundary.
- [ ] Server/client boundaries respected; no server-only import in client code.
- [ ] Loading, empty, error, and unauthorized states handled where relevant.
- [ ] RTL + mobile (390px) + desktop (1440px) verified.
- [ ] `pnpm lint` and `pnpm build` pass.
- [ ] No console errors; no unused code; no secrets.
- [ ] Docs updated if the API/contract/structure changed.
