# Testing and Quality

**Owns:** how to verify work, and the definition of done.

## Current state

There is **no automated test suite**, no test runner in `package.json`, and no CI.
Quality gates today are Biome, the TypeScript build, and manual checks. Do not
claim something is "tested" unless you ran one of the checks below.

## Commands

```bash
pnpm lint      # biome check (lint + format check + import order)
pnpm format    # biome format --write
pnpm build     # next build: type-checks and exercises server/client boundaries
pnpm dev       # http://localhost:3000
pnpm start     # serve the production build
```

`pnpm build` often finds errors that `pnpm dev` hides (RSC boundaries, a
server-only module imported by a client component, static vs dynamic mistakes).
Read the route table in the build output: public catalog routes should be static,
account/login/admin should be dynamic (`ƒ`).

## Manual verification

Run the routes your change touches, at **390x844** and **1440x900**:

- `/`, `/products`, `/product/[slug]`, `/info/[slug]`
- `/cart`, `/checkout`, `/checkout/payment`
- `/login`, `/account/*`, `/admin/*`

Check:

- Browser console: no errors or warnings. Server log: no unhandled rejections.
- No horizontal scroll; RTL looks right; focus states are visible.
- View source on public pages: content, `<h1>`, metadata and JSON-LD are in the
  server HTML.
- Auth flows: wrong OTP, resend cooldown (60 s), five-attempt limit, logout,
  deep link via `?next=`, and rejection of an off-site `next` URL.
- Cart: add, remove, quantity clamp (99), persistence after reload.

Demo values for local testing: phone `09367404731`, OTP `123456`
(`MOCK_OTP_CODE`), discount codes `HEDWIG10` (10%) and `HEDWIG20` (20%).

For an AI agent: screenshots need a browser tool or headless Chrome. If you cannot
take screenshots, say so in your report instead of skipping silently.

## When tests are added

Preferred order: unit tests for `src/shared/lib` (format, pricing), contract tests
for API adapters against a mock server, then Playwright for checkout, login,
account mutations and admin CRUD. Adding a test runner is a new dependency and
needs approval. Update this doc when it happens.

## Definition of done

- [ ] Code is in the owning feature or `src/shared`; no legacy folders.
- [ ] Types defined once; external input validated.
- [ ] Server/client boundaries respected.
- [ ] Loading, empty, error and unauthorized states handled where relevant.
- [ ] RTL, 390 px and 1440 px checked.
- [ ] `pnpm lint` and `pnpm build` pass.
- [ ] No console errors, secrets, debug logs, or dead code.
- [ ] Docs updated if the contract, structure, env vars or rendering changed.
- [ ] Summary lists changed files, verification actually performed, and open
      questions.

Changes stay **uncommitted** unless the user asks you to commit.
