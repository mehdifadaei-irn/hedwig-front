# Feature Map

The project is now fully feature-based. Routes under `src/app` are thin; all
domain code lives in `src/features`, and cross-feature primitives live in
`src/shared`.

## 1. Directory tree

```text
src/
├─ app/                         # routes only
│  ├─ page.tsx                  # /
│  ├─ products/page.tsx
│  ├─ product/[slug]/page.tsx
│  ├─ cart/page.tsx
│  ├─ checkout/page.tsx
│  ├─ checkout/payment/page.tsx
│  ├─ account/...
│  ├─ admin/...
│  ├─ login/page.tsx
│  ├─ info/[slug]/page.tsx
│  ├─ api/auth/[...nextauth]/route.ts
│  ├─ layout.tsx
│  ├─ robots.ts
│  └─ sitemap.ts
│
├─ features/
│  ├─ account/
│  │  ├─ account.actions.ts      # "use server" mutations
│  │  ├─ account.api.ts          # server-only service selection (mock/HTTP)
│  │  ├─ account.constants.ts    # status labels, menu items
│  │  ├─ account.mock.ts         # demo user/orders/addresses/favorites
│  │  ├─ account.types.ts
│  │  ├─ components/
│  │  ├─ index.ts                # server-safe public surface
│  │  └─ client.ts               # "use client" components
│  │
│  ├─ admin/
│  │  ├─ admin.constants.ts      # status labels, nav groups
│  │  ├─ admin.mock.ts           # mock products/orders/customers/reviews
│  │  ├─ admin.types.ts
│  │  ├─ components/
│  │  ├─ index.ts
│  │  └─ client.ts
│  │
│  ├─ auth/
│  │  ├─ auth.actions.ts         # mock OTP request/verify
│  │  ├─ auth.constants.ts       # demo account, OTP limits
│  │  ├─ auth.server.ts          # server-only secret/OTP helpers
│  │  ├─ auth.types.ts
│  │  ├─ auth.utils.ts
│  │  ├─ components/
│  │  ├─ index.ts
│  │  └─ client.ts
│  │
│  ├─ cart/
│  │  ├─ cart.constants.ts       # storage key, seed lines
│  │  ├─ cart.hooks.ts           # useCart
│  │  ├─ cart.store.tsx          # CartProvider + context
│  │  ├─ cart.types.ts
│  │  ├─ components/             # CartButton, AddToCartButton, CartView
│  │  ├─ index.ts
│  │  └─ client.ts
│  │
│  ├─ catalog/
│  │  ├─ catalog.api.ts          # cached getCatalog/getProduct/related
│  │  ├─ catalog.constants.ts    # category labels, sort options
│  │  ├─ catalog.mock.ts         # products/categories/brands
│  │  ├─ catalog.seo.ts          # Product/ItemList JSON-LD
│  │  ├─ catalog.types.ts
│  │  ├─ catalog.utils.ts        # normalize search/category/sort
│  │  ├─ components/             # CatalogBrowser, FilterPanel, sync
│  │  ├─ index.ts
│  │  └─ client.ts
│  │
│  ├─ checkout/
│  │  ├─ checkout.constants.ts   # storage key, shipping methods, provinces
│  │  ├─ checkout.types.ts
│  │  ├─ checkout.utils.ts       # localStorage draft + shipping price
│  │  ├─ components/
│  │  ├─ index.ts
│  │  └─ client.ts
│  │
│  ├─ home/
│  │  ├─ home.constants.ts       # hero slides
│  │  ├─ components/             # hero, strips, banners, countdown
│  │  └─ index.ts
│  │
│  └─ product/
│     ├─ product.recently-viewed.ts
│     ├─ components/             # card, rail, gallery, purchase box, reviews
│     ├─ index.ts                # shared product types
│     └─ client.ts
│
├─ shared/
│  ├─ api/http.ts                # ApiError + server JSON client
│  ├─ components/
│  │  ├─ ui/                     # button, icons, price, headings, rating
│  │  └─ layout/                 # header, footer, menu, search, newsletter
│  ├─ hooks/use-prefers-reduced-motion.ts
│  ├─ lib/                       # format, pricing, site SEO
│  └─ types/next-auth.d.ts
│
├─ auth.ts                       # NextAuth config
└─ proxy.ts                      # protects /account/*
```

## 2. Feature ownership

| Feature | Routes / usage | Server entry | Client entry | Server-only files | Notes |
| --- | --- | --- | --- | --- | --- |
| `account` | `/account`, `/account/orders`, `/account/orders/[id]`, `/account/favorites`, `/account/addresses`, `/account/profile` | `index.ts` | `client.ts` | `account.api.ts`, `account.mock.ts`, `account.actions.ts` | Mock account data + HTTP adapter; NextAuth identity merged into mock profile |
| `admin` | `/admin/*` | `index.ts` | `client.ts` | none (mock is pure) | All managers are client; mock data is server-safe |
| `auth` | `/login`, `/api/auth/*`, `proxy.ts` | `index.ts` | `client.ts` | `auth.actions.ts`, `auth.server.ts` | Mock OTP + NextAuth; see `auth-flow.md` |
| `cart` | `/cart`, header cart button, product add-to-cart | `index.ts` | `client.ts` | `cart.store.tsx` (client) | localStorage cart; `useCart` in `cart.hooks.ts` |
| `catalog` | `/`, `/products` | `index.ts` | `client.ts` | `catalog.api.ts` (`next/cache`) | Types/mock/API/SEO; browser is client |
| `checkout` | `/checkout`, `/checkout/payment` | `index.ts` | `client.ts` | none | Draft in localStorage; shipping constants |
| `home` | `/` sections | `index.ts` | — | none | Mix of server/client components; page imports the barrel |
| `product` | `/product/[slug]`, product cards/rails | `index.ts` (types) | `client.ts` | — | Cross-feature consumers import `client.ts` |

## 3. Shared ownership

| Folder | Contains | Rules |
| --- | --- | --- |
| `shared/components/ui` | Button, icons, price, section heading, star rating | No domain imports. `Price` accepts `{ price, oldPrice }`, not a `Product`. |
| `shared/components/layout` | Header, footer, mobile menu, search, newsletter, breadcrumbs | No feature imports. Header/MobileMenu receive `cartButton` as a slot. |
| `shared/lib` | `format`, `pricing`, site-level SEO | No feature imports. |
| `shared/api` | `ApiError`, `apiRequest` | Server-side backend client; no React/UI imports. |
| `shared/hooks` | Generic hooks (`usePrefersReducedMotion`) | No domain logic. |
| `shared/types` | Global type augmentation (NextAuth) | No runtime code. |

## 4. Import rules

### Server components / pages

```ts
import { getCatalog, toCatalogProducts } from "@/features/catalog";
import { accountService } from "@/features/account";
import { adminProducts } from "@/features/admin";
```

### Client components / pages

```ts
import { CatalogBrowser } from "@/features/catalog/client";
import { AccountSidebar } from "@/features/account/client";
import { ProductsManager } from "@/features/admin/client";
import { CartProvider, useCart } from "@/features/cart/client";
```

### Cross-feature client components

Use the target feature's `client.ts`:

```ts
import { ProductCard, ProductRail } from "@/features/product/client";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
```

The direct `components/...` path is allowed when the barrel would create a
cycle or pull an unnecessarily large tree (for example `ProductCard` importing
`AddToCartButton`, or `CartView` importing `CheckoutSteps`). Keep the exception
narrow and documented in review.

### Server actions

```ts
import { updateProfileAction } from "@/features/account/account.actions";
```

Server actions are a separate public entry and are safe to import from client
components (Next.js turns them into RPC references).

### Forbidden

- `shared/*` importing `features/*`.
- Client code importing `*.api.ts` (server-only).
- Importing another feature's internal types through a deep path when the
  feature already exports them from `index.ts`/`client.ts`.
- Creating new files in `src/components` or `src/lib` — those folders no longer
  exist.

## 5. Adding a new feature

1. Create `src/features/<name>/`.
2. Add only the files you need:
   - `<name>.types.ts` for DTOs/view types.
   - `<name>.constants.ts` for labels, limits, storage keys.
   - `<name>.mock.ts` for local data.
   - `<name>.api.ts` for server data access (`HEDWIG_API_URL` switch).
   - `<name>.actions.ts` for mutations (`"use server"`).
   - `<name>.hooks.ts` for client state (`"use client"`).
   - `<name>.utils.ts` for pure helpers.
   - `components/` for UI.
3. Add `index.ts` (server-safe) and `client.ts` (`"use client"`).
4. Create the route in `src/app` and import from the feature.
5. Add loading/empty/error/unauthorized states.
6. Run `pnpm lint`, `pnpm build`, and 390/1440 screenshots.

## 6. Adding a page to an existing feature

1. Put the route file in `src/app/<route>/page.tsx`.
2. Export `metadata` (and `robots: noindex` for private pages).
3. Fetch on the server through the feature's `index.ts` API.
4. Import interactive pieces from the feature's `client.ts`.
5. Do not duplicate business logic in the page.

## 7. Dependency direction

```text
app ──► features ──► shared
app ───────────────► shared
feature A ──► feature B (public entry only)
shared ──X──► features
```

## 8. Definition of done for a feature change

- [ ] Code is inside the owning feature (or `shared` if genuinely generic).
- [ ] Public surface is exported from `index.ts` / `client.ts`.
- [ ] No server-only module reaches client code.
- [ ] Types, constants, mocks, and actions live in their own files.
- [ ] `pnpm lint` and `pnpm build` pass.
- [ ] RTL, 390px, 1440px, console clean.
- [ ] Docs updated if the feature contract changed.
