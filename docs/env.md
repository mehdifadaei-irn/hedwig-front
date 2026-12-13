# Environment Variables

**Owns:** the list of environment variables. `env.example` is the template; this
doc explains it. Do not repeat this table elsewhere; link here.

Setup: copy `env.example` to `.env.local`. `.env*` files are git-ignored; only
`env.example` is tracked.

| Variable | Used by | Required | Notes |
| --- | --- | --- | --- |
| `HEDWIG_API_URL` | `src/features/account/account.api.ts` | No | Server-only base URL of the backend, for example `https://api.example.com/v1`. When empty, account data comes from the mock. Strip any trailing slash. |
| `AUTH_SECRET` | `src/features/auth/auth.server.ts`, `src/auth.ts` | **Production: yes** | 32+ characters. A dev fallback secret exists for local work only. Never deploy without setting it. |
| `MOCK_OTP_CODE` | `src/auth.ts`, `auth.actions.ts` | No | Mock login code, default `123456`. Delete it, and the mock provider, when the real OTP endpoints are connected. |

Cookie (not an env var): `hedwig_access_token` is the httpOnly cookie the backend
login flow must set. The server forwards it as `Authorization: Bearer <token>`.

## Planned, not implemented

| Variable | Why |
| --- | --- |
| `SITE_URL` | `SITE_URL` is hardcoded as `https://hedwig.com` in `src/shared/lib/seo.ts`. Canonicals, sitemap, robots and JSON-LD all depend on it. Moving it to an env var is tracked in [`known-gaps.md`](./known-gaps.md). |

## Rules

- Server-only variables have no `NEXT_PUBLIC_` prefix. Anything with that prefix
  is shipped to the browser and visible to everyone.
- Never commit `.env*` files or real secrets. Do not paste secrets into docs,
  issues, or AI prompts.
- When you add a variable: add it to `env.example` with a comment, add a row here,
  and name the file that reads it.
- Reference: `01-app/02-guides/environment-variables.md`.
