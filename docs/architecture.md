# Architecture & Coding Standards

**Owns:** directory structure, feature template, import boundaries, naming and
coding style. Rendering is in [`rendering.md`](./rendering.md), SEO in
[`seo.md`](./seo.md), styling in [`ui-and-styling.md`](./ui-and-styling.md).

`src/app` contains routes only; every domain lives in `src/features`;
cross-feature code lives in `src/shared`. Do not create `src/components` or
`src/lib`; they were removed.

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
   avoids UI/state libraries. The one approved data library pair is `axios` +
   `@tanstack/react-query` for browser-side reads
   ([`client-data-fetching.md`](./client-data-fetching.md)).

## 2. Directory structure

```text
src/
├─ app/                         # routes only (pages, layouts, metadata, api)
├─ features/
│  ├─ account/                  # profile, orders, favorites, addresses
│  ├─ admin/                    # admin dashboard and managers
│  ├─ auth/                     # login/sign-up + NextAuth helpers
│  ├─ cart/                     # cart provider, hook, buttons, view
│  ├─ catalog/                  # products, categories, filters, SEO
│  ├─ checkout/                 # address/shipping, payment
│  ├─ home/                     # home sections and hero
│  └─ product/                  # product detail components, cards, rails
├─ shared/
│  ├─ api/http.ts               # ApiError + server JSON client
│  ├─ components/ui/            # button, icons, price, rating, headings
│  ├─ components/layout/        # header, footer, menu, search, newsletter
│  ├─ hooks/                    # generic hooks
│  ├─ lib/                      # format, pricing, site SEO
│  └─ types/                    # global type augmentation
├─ auth.ts                      # NextAuth config
└─ proxy.ts                     # /account/* protection
```

See [`features.md`](./features.md) for the feature-by-feature ownership table and
the exact public entries.

### Feature template

```text
features/<feature>/
  <feature>.types.ts
  <feature>.constants.ts
  <feature>.utils.ts
  <feature>.api.ts          # server-only by convention (never client-imported)
  <feature>.actions.ts      # "use server"; mutations + revalidation
  <feature>.hooks.ts        # "use client"; UI state only
  <feature>.requests.ts     # axios calls (client-safe); see client-data-fetching.md
  <feature>.queries.ts      # query key factory + queryOptions (client-safe)
  <feature>.mutations.ts    # "use client"; useMutation hooks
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
- `app` files importing feature internals directly when a public entry exists.
- Duplicating a DTO that already exists in a feature's `types.ts`.

Narrow exception: a client component may import a specific component file from
another feature when its `client.ts` barrel would create a cycle or pull a heavy
unrelated tree (for example `ProductCard` → `AddToCartButton`). Keep the
exception explicit and review it.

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

Tokens, RTL rules, fonts, images and accessibility are in
[`ui-and-styling.md`](./ui-and-styling.md).

## 7. Data fetching, caching, and rendering

- Strategy per route, caching and invalidation: [`rendering.md`](./rendering.md).
- Adapters, HTTP client, Server Actions: [`data-fetching.md`](./data-fetching.md).
- Catalog reads go through `features/catalog/catalog.api.ts`, never a direct
  `fetch` in a page. Personalized reads call `connection()` or read cookies.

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
4. **Unauthorized** — `/account/*` redirects to `/login?next=...` via `src/proxy.ts`. Admin has no guard yet (see [`known-gaps.md`](./known-gaps.md)).
5. **Offline/unavailable storage** — fail gracefully (existing cart/checkout do).

Server Actions must:

- Catch expected errors and return `{ ok: false, message }`.
- Log unexpected errors server-side with enough context (no secrets).
- Revalidate only the paths/tags that changed.

## 10. SEO and accessibility

See [`seo.md`](./seo.md) and the accessibility checklist in
[`ui-and-styling.md`](./ui-and-styling.md).

## 11. Security

- Secrets only in server-only modules (`*.api.ts`, route handlers, actions).
- Never prefix secrets with `NEXT_PUBLIC_`.
- Auth token in httpOnly, `Secure`, `SameSite=Lax` cookie; not readable by JS.
- Admin authorization must be checked server-side on every admin page/action,
  not only by hiding UI.
- Sanitize rich product descriptions and review text before rendering HTML.
- Validate uploads server-side (mime, size, dimensions); never trust file names.
- Use CSRF protection or strict same-site cookie + origin checks for mutations.

## 12. Testing and definition of done

See [`testing-and-quality.md`](./testing-and-quality.md). There is no automated
test suite yet; `pnpm lint` and `pnpm build` are the minimum gate.
