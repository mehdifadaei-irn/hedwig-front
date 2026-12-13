# Deployment and Production Readiness

**Owns:** build/run, security headers, and the pre-launch checklist.

There is no deployment config in this repo: no Dockerfile, no Vercel config, no CI
workflow. Do not invent one; ask which platform will be used. Platform guidance is
in `01-app/01-getting-started/17-deploying.md`, `02-guides/self-hosting.md` and
`02-guides/production-checklist.md`.

## Build and run

```bash
pnpm install
pnpm build
pnpm start      # port 3000
```

Requirements: Node.js and pnpm 10.13.1 (`packageManager` in `package.json`). The
repo does not pin a Node version (`engines` is not set); use an active LTS release
supported by Next.js 16 and record the chosen version here once the team decides.

## Headers (`next.config.ts`)

Applied to every route: `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`,
`Permissions-Policy` (camera, microphone, geolocation off),
`Strict-Transport-Security`, `X-DNS-Prefetch-Control: on`. `poweredByHeader` is off.

Static assets under `/images`, `/brand` and `/icons` get
`Cache-Control: public, max-age=604800, stale-while-revalidate=86400`.

There is **no Content-Security-Policy**. See `02-guides/content-security-policy.md`.
Note that inline JSON-LD scripts need a nonce or hash under a strict CSP.

## Pre-launch checklist

Blockers (see [`known-gaps.md`](./known-gaps.md)):

- [ ] `AUTH_SECRET` set to a real 32+ character secret.
- [ ] `SITE_URL` changed from `https://hedwig.com` to the real domain in
      `src/shared/lib/seo.ts`.
- [ ] Mock OTP removed and the real backend OTP connected; `MOCK_OTP_CODE` and the
      demo hint deleted.
- [ ] `/admin` protected with a server-side role check on every page and action.
- [ ] Order totals and payment verified on the server, not in the browser.
- [ ] OTP rate limiting moved to shared storage (the in-memory limiter does not
      work across instances or restarts).
- [ ] Demo cart seeding disabled.

Should-have:

- [ ] OG images with a 1.91:1 ratio.
- [ ] `loading.tsx` / `global-error.tsx`, error monitoring, analytics.
- [ ] Content-Security-Policy.
- [ ] CI running `pnpm lint` and `pnpm build`.
- [ ] Real `lastModified` dates in the sitemap.
- [ ] Core Web Vitals checked on a production build.
- [ ] Search Console and sitemap submitted.
