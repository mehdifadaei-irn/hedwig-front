# AI Agent Guide — Hedwig

**Owns:** task recipes, the backend integration playbook, debugging protocol,
anti-patterns, report format, prompt template and glossary. Rules live in
[`AGENTS.md`](../AGENTS.md) and [`architecture.md`](./architecture.md); this file
does not repeat them.

You are working on **Hedwig**, a production-shaped Persian pet-shop storefront
(Next.js 16 App Router, React 19, Tailwind 4, TypeScript). Follow this guide
unless the user explicitly overrides it.

**Read order:** see the table in `AGENTS.md`. Always read
[`known-gaps.md`](./known-gaps.md) so you do not copy a known bad pattern.

If documentation and code disagree, the code is the current truth; update the
docs (or `known-gaps.md`) in the same change. Never invent backend behaviour that
contradicts [`api-contract.md`](./api-contract.md).

---

## 1. What this project is

- Public storefront: `/`, `/products`, `/product/[slug]`, `/cart`, `/checkout`,
  `/checkout/payment`, `/login`, `/info/[slug]`.
- Account area: `/account`, `/account/orders`, `/account/orders/[id]`,
  `/account/favorites`, `/account/addresses`, `/account/profile`.
- Admin panel: `/admin/*` with its own shell (no storefront header/footer).
- Data today is mock/static. Account has a mock/HTTP adapter switch
  (`HEDWIG_API_URL`). The backend service is coming; the contract is ready.
- Auth is NextAuth (Auth.js v5) with a mock phone + OTP provider; `/account/*`
  is protected by `src/proxy.ts`. See `docs/auth-flow.md`.
- Design comes from Figma. Use existing assets/tokens; do not generate
  replacement images.

The product rules (Persian + RTL, integer Toman, server-rendered catalog,
private pages never cached, no new heavy dependencies or generated images,
changes stay uncommitted) are in `AGENTS.md`.

---

## 2. Repository map

See the layout in `AGENTS.md` and the ownership table in
[`features.md`](./features.md). `public/` holds Figma assets, fonts and icons;
`scripts/` holds utility scripts.

---

## 3. Commands

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm lint           # biome check
pnpm format         # biome format --write
pnpm build          # next build (must pass)
pnpm start          # run the production build
```

Before declaring any task done: `pnpm lint` and `pnpm build` must pass.

Useful checks:

```bash
# find a symbol
rg "AccountOrder" src
# inspect rendered HTML quickly
curl -s http://localhost:3000/account | head
```

For screenshots, use headless Chrome at 1440×900 and 390×844. Always check the
browser console for errors and warnings.

---

## 4. Rules

Rules are not repeated here. Where to find them:

| Topic | Doc |
| --- | --- |
| Architecture, imports, naming, TypeScript, React style | [`architecture.md`](./architecture.md) |
| Caching, SSR/SSG/ISR/PPR, `params` as Promises | [`rendering.md`](./rendering.md) |
| Metadata, indexing, JSON-LD | [`seo.md`](./seo.md) |
| Data, money, validation, Server Actions | [`data-fetching.md`](./data-fetching.md) |
| RTL, tokens, accessibility | [`ui-and-styling.md`](./ui-and-styling.md) |
| Secrets, auth, admin checks | `architecture.md` section 11, [`auth-flow.md`](./auth-flow.md) |

Data invariants worth remembering: order items are immutable snapshots, one
default address per user, favorites are unique per user/product, and client-sent
prices are never trusted (see [`data-model.md`](./data-model.md)).

---

## 5. Task recipes

### Recipe A — add a new page

1. Decide whether it is public, personalized, or admin.
2. Create the route file under `src/app/...`.
3. Add `metadata` (title/description/canonical; `robots: noindex` if private).
4. Pick the rendering strategy with [`rendering.md`](./rendering.md), then compose
   feature components and call the feature API on the server.
5. Add loading/error/empty states if data can fail.
6. Follow the checklist in [`seo.md`](./seo.md); update `robots.ts`/`sitemap.ts`.
7. Run lint/build and screenshot both breakpoints.

### Recipe B — add a new feature

```text
src/features/<name>/
  <name>.types.ts
  <name>.constants.ts
  <name>.utils.ts
  <name>.mock.ts       # local data until the backend is connected
  <name>.api.ts        # server-only if it touches secrets/backend
  <name>.actions.ts    # only if it mutates
  <name>.hooks.ts      # only if it needs client state
  components/
  index.ts
  client.ts            # only if client exports exist
```

- `index.ts` exports types/constants/server APIs/actions.
- `client.ts` starts with `"use client"` and exports hooks/interactive
  components.
- Add a barrel only for the public surface; no wildcard re-exports of internals.
- Add at least one usage in a route or another feature.

### Recipe C — connect a backend endpoint

1. Read the endpoint in `docs/api-contract.md`; confirm request/response.
2. Add/update the DTO in `features/<name>/types.ts`.
3. Implement the call in `features/<name>/api.ts`:
   - server-only;
   - uses `shared/api/http.ts` (already implemented) or `fetch` with `cache`/`next`;
   - maps envelope → data;
   - throws typed `ApiError`.
4. Keep or add a mock implementation behind the same interface.
5. Select via environment variable, never `NODE_ENV` alone:

```ts
const apiUrl = process.env.HEDWIG_API_URL?.replace(/\/$/, "");
export const service = apiUrl ? new HttpBackend(apiUrl) : new MockBackend();
```

6. Wire the route/component; do not change UI types unnecessarily.
7. Test: success, 401, 404, 422, 500, empty, slow network.
8. Update docs if the contract changed.

### Recipe D — add a mutation (Server Action)

```ts
"use server";

import { revalidatePath } from "next/cache";
import { featureService } from "./feature.api";
import type { FeatureInput } from "./feature.types";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fields?: Record<string, string> };

export async function updateThing(input: FeatureInput): Promise<ActionResult> {
  try {
    await featureService.updateThing(input);
    revalidatePath("/thing");
    return { ok: true, message: "با موفقیت ذخیره شد." };
  } catch {
    return { ok: false, message: "ذخیره انجام نشد. دوباره تلاش کنید." };
  }
}
```

- Validate before calling the service.
- Never return raw backend errors to the client.
- Revalidate exactly the affected paths/tags.
- In the client, call inside `startTransition` and show pending state.

### Recipe E — add a UI component

1. Put domain components in the feature folder; primitives in
   `shared/components/ui`.
2. Named export, typed props, no `any`.
3. Use existing tokens and RTL utilities.
4. Include hover/focus/disabled states.
5. If interactive, put `"use client"` in that file only.
6. Check keyboard access and contrast.

### Recipe F — auth changes

1. Read `docs/auth-flow.md` and `docs/api-contract.md` §2 first.
2. UI and client flow live in `src/features/auth/components`; server actions in
   `src/features/auth/auth.actions.ts`; provider/session config in `src/auth.ts`.
3. Keep `/account/*` protected by `src/proxy.ts`; preserve the `?next=` deep
   link and the same-origin check in `safeNextPath`.
4. Never expose access/refresh tokens in the session. Tokens belong in the
   encrypted JWT and are read server-side only.
5. Mock OTP is `123456`; do not weaken the 60s resend/5-attempt limits.
6. When the backend lands, replace the mock actions/authorize per
   `docs/auth-flow.md` §7; remove the demo hint and `MOCK_OTP_CODE`.
7. Test login, register, wrong OTP, resend cooldown, logout, deep link, and
   open-redirect rejection at 390/1440.

### Recipe G — fix a bug

1. Reproduce with the smallest route/state.
2. Identify the layer: route, feature API, state, or presentation.
3. Fix at the source, not with a CSS mask or a timeout.
4. Add a regression check if practical.
5. Verify no console errors and run lint/build.

---

## 6. Backend integration playbook

The API contract is `docs/api-contract.md`. When the backend URL/credentials
arrive:

### Step 1 — environment

```env
HEDWIG_API_URL=https://api.example.com/v1
# Server-only. Never expose.
```

Add any gateway/SMS secrets server-side only. Update `env.example` and README.

### Step 2 — shared HTTP layer

Use `src/shared/api/http.ts` (already implemented). Its behaviour is described in
[`data-fetching.md`](./data-fetching.md) section 3. Adjust it to the real backend
envelope in that one place, not in each feature.

### Step 3 — auth

- Keep NextAuth (Auth.js v5) as the session layer; replace the mock Credentials
  `authorize` with backend `/auth/otp/verify` and store backend tokens in the
  encrypted JWT. Full guide: `docs/auth-flow.md` §7.
- Read the access token server-side (decode the Auth.js JWT or `getApiToken()`),
  forward it as Bearer. Never expose tokens in the session or client components.
- On `401`, redirect to `/login?next=<current-path>`; handle refresh failure.
- `/account/*` stays protected by `src/proxy.ts`.
- Admin: separate role/provider and a server-side guard on every route/action.

### Step 4 — wire domain by domain

Order: auth → account → catalog → checkout/orders/payments → admin.

For each domain:

- DTOs match the contract exactly.
- Mock remains for local development (`HEDWIG_API_URL` empty).
- Server Actions call the service, not `fetch` directly.
- Update the integration map in `docs/api-contract.md` if paths change.

### Step 5 — cache and revalidation

- Catalog reads: wrap in a function with `"use cache"`, `cacheLife(...)` and
  `cacheTag("catalog")` (see [`rendering.md`](./rendering.md)). Do not use the
  old `fetch(..., { next: { revalidate } })` style.
- After admin product/category/brand mutations, call `updateTag("catalog")` in the
  Server Action. From a webhook route, call `revalidateTag("catalog", "max")`
  (two arguments in this Next.js version).
- Account, orders and admin: `cache: "no-store"` and dynamic rendering.

### Step 6 — tests

- Contract tests against a mock server or recorded fixtures.
- Manual: wrong OTP, expired session, empty favorites, out-of-stock order,
  failed payment, invalid coupon, unauthorized admin.
- Check cookies in DevTools: `HttpOnly`, `Secure` (prod), `SameSite=Lax`.

---

## 7. Next.js 16 gotchas

- **Docs are local:** `node_modules/next/dist/docs/`. Read before using an API
  you "remember" from older versions.
- **Async route props:** `params` and `searchParams` are Promises.
- **Cache Components is enabled:** `cacheComponents: true`. Dynamic APIs and
  personalized data need `connection()`/cookies. Don't wrap the whole app in
  `"use cache"`.
- **`"use cache"` scope:** put it on data functions/pages that are truly shared;
  never on account/admin.
- **Server Actions:** must be async, in a `"use server"` file or inline; return
  serializable data only.
- **Client boundaries:** a `"use client"` barrel imported by a server component
  is fine, but a server-only module imported by a client component will fail the
  build. Keep separate entry points.
- **Images:** `next/image` needs known dimensions or `fill`; remote domains must
  be configured in `next.config.ts` when the backend serves images.
- **Metadata:** export `metadata` or `generateMetadata`; `noindex` for private
  routes.
- **Build output:** account/admin routes should be dynamic (`ƒ`); catalog routes
  static (`○`) or partially prerendered. If a private route becomes static, you
  leaked data or forgot `connection()`. More in [`rendering.md`](./rendering.md).
- **`revalidateTag` takes two arguments** (`tag`, `profile`); the one-argument form
  is deprecated. `updateTag` works in Server Actions only.

---

## 8. Debugging protocol

1. **Read the error**, then the file/line; do not guess.
2. Check the server terminal and browser console separately.
3. For data bugs, log the shape at the boundary (temporarily), not deep in UI.
4. For hydration errors, find the branch that differs between server and client
   (dates, `localStorage`, `window`, random IDs).
5. For cache bugs, check `cacheLife`, `cacheTag`, `connection()`, and cookies.
6. For RTL bugs, inspect computed `margin-inline`/`inset-inline`, not `left`.
7. For build-only errors, run `pnpm build` — TypeScript and RSC boundary errors
   often appear only there.
8. Remove temporary logs before finishing.

---

## 9. Anti-patterns (do not do)

- Adding `"use client"` to a whole page because one button is interactive.
- Fetching account data in a client `useEffect`.
- Hardcoding prices/totals in checkout or trusting client totals.
- Adding a new state/UI/fetch library for a small feature.
- Duplicating `AccountOrder`/`Product` types in multiple files.
- Using `left/right` margins in RTL layouts.
- Using Latin digits in Persian UI copy (except LTR identifiers).
- Adding generated/AI images or changing Figma assets.
- Editing `src/app/admin` or public pages to make account code compile.
- Committing secrets, `.env` files, or build artifacts.
- Rewriting/moving many files in one task without being asked.
- Marking an order paid from the browser callback without server verification.

---

## 10. Definition of done

See [`testing-and-quality.md`](./testing-and-quality.md). Also list changed files,
verification you actually ran, and open questions in your report.

---

## 11. Report format

When you finish, reply with:

```markdown
## Summary
One or two sentences.

## Changed
- path — what/why

## Verification
- pnpm lint: pass
- pnpm build: pass
- Screenshots: 390 / 1440
- Console: clean

## Notes / open questions
- ...
```

Keep it short. Do not paste entire files.

---

## 12. Prompt template for the user

Works with any AI tool:

```text
Project: Hedwig (Next.js 16, React 19, Tailwind 4, TypeScript, fa-IR/RTL).
Read AGENTS.md, then docs/known-gaps.md, then the docs AGENTS.md lists for this
task. Follow the feature-based structure. Do not add dependencies or generated
images. Persian UI, Toman integers, RTL-safe styles.
Task: <describe the feature/bug>.
Constraints: <files/routes to keep unchanged, acceptance criteria>.
Verify with pnpm lint and pnpm build; say which checks you could not run.
```

---

## 13. Glossary

| Term | Meaning |
| --- | --- |
| پروفایل کاربر | Account dashboard (`/account`) |
| سفارش‌های من | My orders (`/account/orders`) |
| لیست‌های من | Favorites (`/account/favorites`) |
| آدرس‌های من | Addresses (`/account/addresses`) |
| اطلاعات حساب من | Profile settings (`/account/profile`) |
| سبد خرید | Cart |
| تسویه حساب | Checkout |
| پیشتاز / تیپاکس | Pishtaz / Tipax shipping |
| زرین‌پال | Zarinpal payment gateway |
| تخفیف | Discount |
| موجودی | Stock |
| پیش‌فرض | Default |
