<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Hedwig project guide

Read these before writing code:

1. `docs/ai-agent-guide.md` — operating manual, recipes, checklists.
2. `docs/architecture.md` — feature-based structure and coding style.
3. `docs/data-model.md` — entities, enums, invariants.
4. `docs/api-contract.md` — backend endpoints and payloads.
5. `docs/auth-flow.md` — login/sign-up and NextAuth backend hand-off.
6. `node_modules/next/dist/docs/` — the installed Next.js 16 docs.

## Hard rules

- Public site: Persian, RTL, Toman integers, server-rendered catalog.
- New code goes in `src/features/<feature>/` or `src/shared/`; route files stay
  thin. Do not recreate `src/lib` or `src/components`; they were removed.
- One feature = one folder. Public surface is `index.ts` (server-safe) and
  `client.ts` (`"use client"`). Never import a feature's `*.api.ts` from client
  code.
- Account/admin are `noindex`, dynamic, and never cached across users. Call
  `connection()` or read cookies for personalized pages.
- Auth is NextAuth (Auth.js v5) in `src/auth.ts`; login/sign-up lives in
  `src/features/auth`; `/account/*` is protected by `src/proxy.ts`. The OTP is a
  local mock (`123456`) until the backend lands. Never expose access/refresh
  tokens in the session; follow `docs/auth-flow.md`.
- Server Components by default; `"use client"` only at the smallest boundary.
  No initial data fetching in `useEffect`.
- Validate external input and Server Action payloads. Return
  `{ ok, message }` results; never leak raw backend errors.
- Money: integer Toman; totals are computed server-side. Dates: ISO from API,
  Jalali only at render time.
- Do not add dependencies, generated images, or replace Figma assets.
- Keep the public site and admin panel working when changing account code.
- Verify with `pnpm lint`, `pnpm build`, and 390/1440 screenshots.
- Leave changes uncommitted unless the user asks otherwise.

## Backend

The contract is `docs/api-contract.md`. Use `HEDWIG_API_URL` on the server to
switch adapters; keep a mock implementation. Auth uses the httpOnly
`hedwig_access_token` cookie. Implement in order: auth → account → catalog →
checkout/orders/payments → admin. Update docs when the contract changes.
