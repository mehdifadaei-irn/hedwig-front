# Documentation

This folder is the contract between the **Hedwig frontend**, the **future backend
service**, and **AI coding agents** working on this repository.

| Document | Audience | Purpose |
| --- | --- | --- |
| [`architecture.md`](./architecture.md) | Frontend developers, AI agents | Feature-based directory structure, coding style, import rules, migration map |
| [`data-model.md`](./data-model.md) | Backend + frontend | Canonical entities, fields, enums, constraints, relationships |
| [`api-contract.md`](./api-contract.md) | Backend + frontend | Endpoints, request/response payloads, errors, auth, integration map |
| [`ai-agent-guide.md`](./ai-agent-guide.md) | AI agents | Operating manual: read order, rules, recipes, checklists |

## Reading order

1. **Everyone:** `architecture.md` → `data-model.md` → `api-contract.md`.
2. **AI agents:** `ai-agent-guide.md` first, then the three documents above.
3. **Backend team:** `data-model.md` → `api-contract.md`; skim
   `architecture.md` for how the frontend consumes the API.

## Source of truth

- **Runtime behaviour:** the code in `src/`.
- **Backend contract:** `docs/api-contract.md` + `docs/data-model.md`.
- **Code conventions:** `docs/architecture.md`.
- **Agent rules:** root `AGENTS.md` (short) + `docs/ai-agent-guide.md` (full).

If code and documentation disagree, treat the code as the current truth, then
update the documentation in the same change. Never let the docs silently drift.

## Project snapshot

- **Framework:** Next.js 16.3 (App Router, Turbopack), React 19, Tailwind CSS 4.
- **Language:** TypeScript, strict mode.
- **Lint/format:** Biome 2.4.
- **Package manager:** pnpm 10.
- **Locale:** Persian (`fa-IR`), RTL, Vazirmatn.
- **Currency:** Toman, integer, no decimals.
- **Rendering:** Cache Components + PPR; catalog is cached, personalized and
  transactional pages are dynamic.
- **Current data:** local mock/static data; account area already has a
  mock/HTTP adapter switch (`HEDWIG_API_URL`).
- **No UI library, no state library, no data-fetching library.** Keep it that
  way unless there is a measured need.

## Backend integration in one paragraph

The backend should expose the endpoints in `api-contract.md` under a versioned
base URL (for example `https://api.hedwig.com/v1`). The frontend sends the
httpOnly `hedwig_access_token` cookie as `Authorization: Bearer <token>` and
expects the standard success/error envelopes. Catalog endpoints are cacheable;
account, cart, checkout, orders, and admin endpoints are `no-store`. Amounts
are integer Toman, dates are ISO 8601 UTC, IDs are strings, and error codes are
stable machine-readable strings. Set `HEDWIG_API_URL` on the Next.js server to
switch the account service from mock to HTTP. The remaining domains are wired
the same way when their adapters are implemented.
