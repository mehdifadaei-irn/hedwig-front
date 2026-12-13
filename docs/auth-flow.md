# Authentication Flow (Login / Sign-up)

**Owns:** login/sign-up UX, NextAuth setup, route protection, mock OTP, and the
backend hand-off for auth (the auth endpoint shapes stay in `api-contract.md` §2).
**Status:** implemented with NextAuth (Auth.js v5 beta) and a local mock OTP.
**Backend:** not connected yet; this document is the hand-off contract.
**Related:** [`api-contract.md`](./api-contract.md) §2, [`data-model.md`](./data-model.md) (User, OTP, Session).

---

## 1. What is implemented

- Phone + OTP login and registration (passwordless), matching the existing
  Hedwig visual language.
- Two modes: **ورود** (login) and **ثبت نام** (register).
- Register adds a final “اطلاعات حساب” step (first name, last name, optional
  email, terms acceptance).
- NextAuth v5 Credentials provider with a JWT session.
- `/account/*` is protected by `src/proxy.ts` (Next.js 16 proxy convention,
  formerly middleware).
- Safe post-login redirect (`?next=...`), open-redirect protection.
- Mock OTP server actions with 60s resend cooldown and 5-attempt limit.
- Logout button in the account sidebar.
- Session identity is merged into the mock account profile, and profile edits
  refresh the session (`unstable_update`).
- All pages are Persian/RTL and reuse existing tokens/components.

### Demo credentials

| Field | Value |
| --- | --- |
| Phone | `09367404731` |
| OTP | `123456` |
| Name | رمضان محمدگلی (demo profile) |

Any valid `09xxxxxxxxx` phone works in mock mode. Registering with a new phone
uses the name entered in the sign-up step.

> Remove the demo hint and the hardcoded OTP as soon as the real backend is
> connected. See §7.

---

## 2. UX flow

```text
/account (logged out)
   └─ proxy redirect → /login?next=/account

/login
   ├─ tab: ورود
   │   ├─ phone ──requestOtpAction──► OTP step
   │   ├─ OTP ──verifyOtpAction──► signIn("credentials") ──► next || /account
   │   └─ resend (60s cooldown) / edit phone
   │
   └─ tab: ثبت نام
       ├─ phone ──requestOtpAction──► OTP step
       ├─ OTP ──verifyOtpAction──► details step
       ├─ first/last name + optional email + terms
       └─ signIn("credentials", mode=register) ──► next || /account

/account (logged in)
   └─ sidebar → خروج از حساب کاربری → signOut → /
```

### Validation

| Field | Rule |
| --- | --- |
| Phone | `09` + 9 digits; Persian/Arabic digits normalized |
| OTP | exactly 6 digits |
| First/last name (register) | required, trimmed, max 40 chars |
| Email (register) | optional; basic `x@y.z` check |
| Terms (register) | required |

### Error messages

- Invalid phone: «شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.»
- Wrong OTP: «کد تأیید صحیح نیست. n تلاش باقی مانده است.»
- Too many attempts: «تعداد تلاش‌ها بیش از حد مجاز است. کد جدید دریافت کنید.»
- Resend too early: «برای ارسال مجدد n ثانیه صبر کنید.»
- Credentials failure: «شماره موبایل یا کد تأیید صحیح نیست. دوباره تلاش کنید.»
- Network/unexpected: «ورود انجام نشد. اتصال خود را بررسی کنید...»

---

## 3. Files and responsibilities

| File | Responsibility |
| --- | --- |
| `src/auth.ts` | NextAuth config: Credentials provider, JWT/session callbacks, redirect callback, exports `auth`, `signIn`, `signOut`, `unstable_update` |
| `src/app/api/auth/[...nextauth]/route.ts` | Auth.js route handlers |
| `src/proxy.ts` | Protects `/account/:path*`, preserves `?next=` |
| `src/app/login/page.tsx` | Server page: redirects authenticated users, renders the form + benefits aside |
| `src/features/auth/auth.constants.ts` | Demo account, OTP length, resend/attempt limits |
| `src/features/auth/auth.types.ts` | `AuthMode`, `AuthStep`, `AuthActionResult` |
| `src/features/auth/auth.utils.ts` | Phone normalization/validation, safe `next` path, digit conversion |
| `src/features/auth/auth.actions.ts` | Mock `requestOtpAction` / `verifyOtpAction` (server actions) |
| `src/features/auth/auth.server.ts` | Server-only mock OTP/secret helpers |
| `src/features/auth/components/login-form.tsx` | Client form: tabs, steps, timer, errors, `signIn` |
| `src/features/auth/components/logout-button.tsx` | Client `signOut` button |
| `src/features/auth/index.ts` | Server-safe public exports |
| `src/features/auth/client.ts` | `"use client"` public exports |
| `src/shared/types/next-auth.d.ts` | Session/User type augmentation |

---

## 4. NextAuth configuration

```ts
// src/auth.ts (current, simplified)
const nextAuth = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET ?? "<local fallback>",
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { phone: {}, code: {}, mode: {}, firstName: {}, lastName: {}, email: {} },
      authorize(credentials) {
        // mock: phone valid + code === 123456
        return { id, name, email, phone, firstName, lastName, mode };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      // initial sign-in + unstable_update (profile edits)
      return token;
    },
    session({ session, token }) {
      // expose only safe user fields
      return session;
    },
    redirect({ url, baseUrl }) {
      // same-origin only
      return url.startsWith("/") ? `${baseUrl}${url}` : baseUrl;
    },
  },
});
```

### Session shape

```ts
{
  user: {
    id: "mock-09123456789",
    name: "علی رضایی",
    email: "ali@example.com",
    phone: "09123456789",
    firstName: "علی",
    lastName: "رضایی",
    mode: "register"
  },
  expires: "2027-01-11T09:36:46.860Z"
}
```

`mode` is `login` or `register`. Never expose access/refresh tokens in the
session object; `/api/auth/session` is readable by the browser.

### Cookies

Auth.js manages:

| Cookie | Notes |
| --- | --- |
| `authjs.session-token` (dev) / `__Secure-authjs.session-token` (prod) | Encrypted JWT session, `HttpOnly`, `SameSite=Lax` |
| `authjs.csrf-token` | CSRF double-submit token |
| `authjs.callback-url` | Post-login fallback |

Set `AUTH_SECRET` in production. The local fallback in `src/auth.ts` exists only
to keep `pnpm dev`/`pnpm build` working without a `.env` file.

---

## 5. Route protection

`src/proxy.ts`:

```ts
import { auth } from "@/auth";

export default auth((request) => {
  if (request.auth) return;
  const loginUrl = new URL("/login", request.nextUrl.origin);
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return Response.redirect(loginUrl);
});

export const config = { matcher: ["/account/:path*"] };
```

- Preserves deep links: `/account/orders` → `/login?next=/account/orders`.
- `safeNextPath` in the login form only accepts relative same-origin paths and
  rejects `/login` (no loops) and `//evil.example` (open redirect).
- Do not add `/checkout` to the matcher; guest checkout must remain possible
  until the backend decides otherwise.
- When admin auth is added, extend the matcher to `/admin/:path*` and check the
  role server-side (see §7.6).

---

## 6. Mock OTP behaviour

`requestOtpAction(phone)`:

1. Normalize and validate the phone.
2. Enforce 60s per-phone resend cooldown (in-memory `Map`).
3. Reset failed attempts.
4. Return `{ ok: true, retryAfter: 60, devCode? }`.

`verifyOtpAction(phone, code)`:

1. Require a prior request (in-memory).
2. Enforce 5 failed attempts.
3. Compare with `MOCK_OTP_CODE` (default `123456`).
4. Reset attempts on success.

Both actions live in the server process. They reset on restart and are **not**
shared across instances. Replace them with backend calls before production.

### Mock limitations

- Any valid phone can log in; there is no user database.
- No SMS is sent; the OTP is shown in the UI for the demo.
- The registered name lives in the session and is merged into the mock account
  profile; a server restart resets the mock profile store.
- No refresh-token rotation or server-side revocation yet.
- Admin routes are still unprotected.

---

## 7. Backend integration

The target backend endpoints are in [`api-contract.md`](./api-contract.md) §2:

```text
POST /auth/otp/request   { phone, purpose }
POST /auth/otp/verify    { challengeId, code }  → user + tokens
POST /auth/refresh       → rotated tokens
POST /auth/logout        → revoke refresh token
GET  /auth/me            → user + roles
```

### 7.1 Recommended architecture

Keep NextAuth as the session layer, and let the Credentials provider call the
backend:

```text
Browser
  │ phone
  ▼
requestOtpAction ──► POST /auth/otp/request ──► SMS
  │ challengeId
  ▼
Browser (OTP step)
  │ challengeId + code
  ▼
NextAuth authorize ──► POST /auth/otp/verify ──► user + access/refresh tokens
  │
  ▼
Auth.js JWT (httpOnly cookie) stores user + tokens (encrypted)
  │
  ├─ Server Components/Actions: decode JWT → Bearer access token → backend API
  └─ Browser: only safe user fields via session
```

Why: one session cookie, no tokens in `localStorage`, refresh handled server-side,
and the existing `auth()`/proxy protection keeps working.

### 7.2 Replace the mock OTP request

`requestOtpAction` becomes:

```ts
"use server";

export async function requestOtpAction(phone: string) {
  const normalized = normalizePhone(phone);
  if (!isValidIranMobile(normalized)) {
    return { ok: false, message: "شماره موبایل معتبر نیست." };
  }

  const response = await fetch(`${process.env.HEDWIG_API_URL}/auth/otp/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: normalized, purpose: "login" }),
    cache: "no-store",
  });

  if (!response.ok) {
    return { ok: false, message: "ارسال کد انجام نشد. دوباره تلاش کنید." };
  }

  const { data } = await response.json();
  return {
    ok: true,
    message: "کد تأیید ارسال شد.",
    challengeId: data.challengeId,
    retryAfter: data.resendAfter ?? 60,
  };
}
```

Return the `challengeId` to the client and pass it into `signIn`:

```ts
await signIn("credentials", {
  phone,
  challengeId,
  code: otp,
  mode,
  redirect: false,
});
```

For registration, the backend can create the user on verify, or expose a
`purpose: "register"` flag and return `isNewUser`.

### 7.3 Replace `authorize`

```ts
Credentials({
  credentials: {
    phone: {}, challengeId: {}, code: {}, mode: {},
    firstName: {}, lastName: {}, email: {},
  },
  async authorize(credentials) {
    const response = await fetch(`${API_URL}/auth/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        challengeId: credentials.challengeId,
        code: credentials.code,
        profile:
          credentials.mode === "register"
            ? {
                firstName: credentials.firstName,
                lastName: credentials.lastName,
                email: credentials.email,
              }
            : undefined,
      }),
      cache: "no-store",
    });

    if (!response.ok) return null;

    const { data } = await response.json();
    return {
      id: data.user.id,
      name: `${data.user.firstName} ${data.user.lastName}`,
      email: data.user.email,
      phone: data.user.phone,
      firstName: data.user.firstName,
      lastName: data.user.lastName,
      mode: credentials.mode === "register" ? "register" : "login",
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      accessTokenExpires: Date.now() + data.expiresIn * 1000,
    };
  },
})
```

Augment `User` and `JWT` with `accessToken`, `refreshToken`,
`accessTokenExpires`, and `error` in `src/shared/types/next-auth.d.ts`. Keep them out
of `Session`.

### 7.4 JWT and refresh rotation

```ts
async jwt({ token, user }) {
  if (user) {
    token.sub = user.id;
    token.phone = user.phone;
    token.firstName = user.firstName;
    token.lastName = user.lastName;
    token.accessToken = user.accessToken;
    token.refreshToken = user.refreshToken;
    token.accessTokenExpires = user.accessTokenExpires;
    return token;
  }

  if (Date.now() < (token.accessTokenExpires ?? 0)) return token;

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: token.refreshToken }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("refresh failed");
    const { data } = await response.json();
    return {
      ...token,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? token.refreshToken,
      accessTokenExpires: Date.now() + data.expiresIn * 1000,
      error: undefined,
    };
  } catch {
    return { ...token, error: "RefreshAccessTokenError" };
  }
}
```

In `session`, expose only `error` (safe), not the tokens:

```ts
session.error = token.error;
```

If `session.error === "RefreshAccessTokenError"`, the account layout/proxy
should redirect to `/login?next=...`.

### 7.5 Server-side token access

Because tokens stay in the encrypted JWT, API adapters need a server-only helper:

```ts
// src/features/auth/server.ts
import { cookies } from "next/headers";
import { decode } from "next-auth/jwt";

export async function getApiToken() {
  const store = await cookies();
  const cookieName =
    process.env.NODE_ENV === "production"
      ? "__Secure-authjs.session-token"
      : "authjs.session-token";
  const raw = store.get(cookieName)?.value;
  if (!raw) return null;

  const token = await decode({
    token: raw,
    secret: process.env.AUTH_SECRET!,
    salt: cookieName,
  });

  if (token?.error || typeof token?.accessToken !== "string") return null;
  return token.accessToken;
}
```

Use it in `src/features/account/account.api.ts` (and future feature APIs) instead of
`cookies().get("hedwig_access_token")`:

```ts
const token = await getApiToken();
const headers = {
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};
```

Alternative: keep the backend’s own `hedwig_access_token` cookie and use
NextAuth only for identity. That means two cookies and duplicate refresh logic;
prefer the JWT approach unless the backend mandates its own session cookie.

### 7.6 Admin authentication

- Add a separate admin provider (or a `role` claim from the same backend).
- Return `role` in the user/JWT; expose it in the session (safe).
- Protect `/admin/:path*` in `src/proxy.ts`:

```ts
const isAdmin = request.auth?.user.role === "owner" ||
                request.auth?.user.role === "admin";
if (!isAdmin) return Response.redirect(new URL("/admin/login", request.url));
```

- Enforce the same check in every admin layout/action. Proxy-only checks are not
  enough for Server Actions.
- Never reuse a customer session for admin mutations.

### 7.7 Logout with backend revocation

Replace the client-only logout with a server action:

```ts
"use server";

export async function logoutAction() {
  const token = await getApiToken();
  if (token) {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => undefined);
  }
  await signOut({ redirectTo: "/" });
}
```

Render it in a `<form action={logoutAction}>` so the cookie is cleared and the
backend refresh token is revoked.

### 7.8 Error mapping

| Backend code | UI message |
| --- | --- |
| `VALIDATION_ERROR` | Show `fields.phone` or a generic validation message |
| `OTP_INVALID` | «کد تأیید صحیح نیست.» |
| `OTP_EXPIRED` | «کد منقضی شده است. کد جدید دریافت کنید.» |
| `RATE_LIMITED` | «برای ارسال مجدد n ثانیه صبر کنید.» |
| `UNAUTHORIZED` | Redirect to `/login?next=...` |
| `FORBIDDEN` | «دسترسی به این بخش مجاز نیست.» |
| `INTERNAL_ERROR` | «خطای غیرمنتظره رخ داد. دوباره تلاش کنید.» |

Auth.js collapses `authorize` failures into `CredentialsSignin` by default. To
show precise messages, either:

- handle request/verify errors in the server action before calling `signIn`, or
- throw a custom `CredentialsSignin` subclass with a `code` and map it in the
  client `signIn` response.

### 7.9 Security checklist

- [ ] OTP hashed at rest, 2–5 minute expiry, single use.
- [ ] Max 5 verify attempts; invalidate the challenge after that.
- [ ] Per-phone and per-IP rate limits on request/verify.
- [ ] No user enumeration: request always returns a generic success.
- [ ] Session cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
- [ ] `AUTH_SECRET` set to a 32+ character random value in production.
- [ ] Refresh token rotation and revocation on logout/password reset.
- [ ] `next` redirect restricted to same-origin relative paths.
- [ ] CSRF handled by Auth.js; keep same-site cookies.
- [ ] Admin role checked server-side on every route/action.
- [ ] Never log OTPs, tokens, or full phone numbers in production logs.
- [ ] Remove the demo OTP hint and fallback secret.

### 7.10 Testing checklist

- [ ] Request OTP with invalid/valid phone.
- [ ] Wrong OTP 1..5 times, then correct code.
- [ ] Expired/consumed challenge.
- [ ] Resend before/after cooldown.
- [ ] Login existing user; register new user with names/email.
- [ ] Terms not accepted → blocked.
- [ ] Deep link `/account/orders` → login → returns to orders.
- [ ] `?next=//evil.example` → falls back to `/account`.
- [ ] Logout clears the session and redirects to `/`.
- [ ] Session expiry/refresh failure → login redirect.
- [ ] Admin user cannot access customer-only mutations; customer cannot access admin.
- [ ] Cookies verified in DevTools (HttpOnly/Secure/SameSite).
- [ ] Mobile 390px and desktop 1440px; no console errors.

---

## 8. Environment

Variables (`AUTH_SECRET`, `MOCK_OTP_CODE`, `HEDWIG_API_URL`) are documented in
[`env.md`](./env.md). `AUTH_SECRET` is server-only; never use
`NEXT_PUBLIC_AUTH_SECRET`.

---

## 9. Migration checklist (when the backend is ready)

1. Add the backend URL and secret to the server environment.
2. Implement `POST /auth/otp/request`, `/auth/otp/verify`, `/auth/refresh`,
   `/auth/logout`, `/auth/me` per `api-contract.md` §2.
3. Replace `requestOtpAction`/`verifyOtpAction` with API calls; keep the same
   client contract (`challengeId`, `retryAfter`, error messages).
4. Replace the mock `authorize` with the backend verify call; store tokens in the
   JWT, not the session.
5. Add `accessToken`/`refreshToken`/`accessTokenExpires` to the JWT type.
6. Implement refresh rotation in the `jwt` callback.
7. Add `getApiToken()` and switch `accountService` to it.
8. Replace client logout with the server action that revokes the backend token.
9. Add admin auth/role checks and protect `/admin/*`.
10. Remove the demo hint, `MOCK_OTP_CODE`, and the fallback secret.
11. Run the testing checklist in §7.10 and update this document.
