# Hedwig — online pet shop

Persian (`fa-IR`), right-to-left pet-shop storefront built with Next.js 16
(App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 and
NextAuth v5. The design follows the project's Figma file. There is no real backend
yet: catalog, admin and checkout use local mock data, and the account area has a
mock/HTTP switch.

## Quick start

Prerequisites: Node.js (an active LTS release) and pnpm 10.13.1.

```bash
pnpm install
cp env.example .env.local   # optional for local dev; see docs/env.md
pnpm dev                    # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` | Production build (also type-checks) |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Biome check |
| `pnpm format` | Biome format (write) |

There is no test runner or CI yet. See [`docs/testing-and-quality.md`](./docs/testing-and-quality.md).

Demo login: phone `09367404731`, OTP `123456`. Demo discount codes: `HEDWIG10`
(10%) and `HEDWIG20` (20%). The cart is seeded with sample items on first visit.

## Routes and rendering

| Route | Page | Rendering |
| --- | --- | --- |
| `/` | Home | Cached (`"use cache"`, hours) |
| `/products` | Product list | Cached (hours); filters run client-side |
| `/product/[slug]` | Product detail | Static params + cached (days) |
| `/info/[slug]` | About, contact, FAQ, terms, privacy, app | Static params |
| `/cart` | Cart | Server page + client view (`localStorage`), `noindex` |
| `/checkout`, `/checkout/payment` | Address, shipping, payment | Static shell + client form, `noindex` |
| `/login` | Login / sign-up | Dynamic, `noindex` |
| `/account/*` | Profile, orders, favorites, addresses | Dynamic, private, protected by `src/proxy.ts` |
| `/admin/*` | Admin panel (products, orders, categories, brands, customers, reviews, settings) | Dynamic, `noindex`, mock data, **no auth guard yet** |

How and why: [`docs/rendering.md`](./docs/rendering.md) and [`docs/seo.md`](./docs/seo.md).

## Documentation

Start with [`AGENTS.md`](./AGENTS.md). It is the single entry point for people and
for every AI tool (`CLAUDE.md` and `GEMINI.md` import it). The full index with
what each file owns is [`docs/README.md`](./docs/README.md).

| Doc | Topic |
| --- | --- |
| [`docs/known-gaps.md`](./docs/known-gaps.md) | Where code does not yet follow the rules |
| [`docs/architecture.md`](./docs/architecture.md) | Structure, import rules, coding style |
| [`docs/features.md`](./docs/features.md) | Feature ownership |
| [`docs/rendering.md`](./docs/rendering.md) | SSG, ISR, SSR, PPR, caching |
| [`docs/seo.md`](./docs/seo.md) | Metadata, sitemap, JSON-LD |
| [`docs/data-fetching.md`](./docs/data-fetching.md) | API layer, Server Actions |
| [`docs/ui-and-styling.md`](./docs/ui-and-styling.md) | Tailwind, RTL, a11y |
| [`docs/env.md`](./docs/env.md) | Environment variables |
| [`docs/auth-flow.md`](./docs/auth-flow.md) | Login and NextAuth |
| [`docs/data-model.md`](./docs/data-model.md), [`docs/api-contract.md`](./docs/api-contract.md) | Backend contract |
| [`docs/testing-and-quality.md`](./docs/testing-and-quality.md), [`docs/deployment.md`](./docs/deployment.md) | Verification and launch |
| [`docs/ai-agent-guide.md`](./docs/ai-agent-guide.md) | Recipes for AI agents |

## Project layout

```text
src/app/        routes, metadata, sitemap, robots, manifest (thin)
src/features/   account, admin, auth, cart, catalog, checkout, home, product
src/shared/     api, components (ui, layout), hooks, lib, types
src/auth.ts     NextAuth config
src/proxy.ts    protects /account/*
```

Each feature has a server-safe `index.ts` and, when needed, a `"use client"`
`client.ts`. Details: [`docs/architecture.md`](./docs/architecture.md).

## Account backend adapter

`src/features/account/account.api.ts` exposes `accountService`. It uses
`HttpAccountBackend` when `HEDWIG_API_URL` is set and `MockAccountBackend`
otherwise. Server Actions are in `src/features/account/account.actions.ts`
(`updateProfile`, `addAddress`, `updateAddress`, `deleteAddress`,
`setDefaultAddress`, `removeFavorite`). Catalog, admin and checkout have no such
switch yet. See [`docs/data-fetching.md`](./docs/data-fetching.md).

## Figma assets (optional)

Most assets are already in `public/`. The three promo banners and the delivery
banner are CSS recreations. With a Figma personal access token you can fetch the
exact exports:

```bash
printf '%s' 'figd_...' > ~/.figma-token
chmod 600 ~/.figma-token
node scripts/fetch-figma-assets.mjs
```

The script writes to `public/images/banners/` and
`public/images/products/dental-treat.png`. See
[`docs/ui-and-styling.md`](./docs/ui-and-styling.md).

## Before going live

Set `AUTH_SECRET`, replace `SITE_URL` in `src/shared/lib/seo.ts`, remove the mock
OTP, and protect `/admin`. Full list: [`docs/deployment.md`](./docs/deployment.md).
