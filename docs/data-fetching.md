# Data Fetching and API Calls

**Owns:** how the frontend talks to data (mock or backend): the adapter pattern,
the HTTP client, Server Actions, and the steps to wire a real endpoint. The
endpoint list itself is in [`api-contract.md`](./api-contract.md).

Reads that must happen in the browser (search-as-you-type, "load more", polling,
optimistic updates) are covered in [`client-data-fetching.md`](./client-data-fetching.md)
(axios + TanStack Query). Everything below is server-side.

## 1. Where data comes from today

| Domain | Source | Backend switch |
| --- | --- | --- |
| Account | `AccountBackend` interface: `MockAccountBackend` or `HttpAccountBackend` | Yes, `HEDWIG_API_URL` |
| Catalog | `catalog.mock.ts` read directly by `catalog.api.ts` | **No** |
| Admin | `admin.mock.ts` | **No** |
| Cart, checkout draft | `localStorage` in the browser | n/a |
| Auth | NextAuth Credentials with a mock OTP | Mock only |

Only account has a real adapter switch. Everything else is mock-only. Do not
describe the others as "ready to switch".

## 2. Rules

1. **Fetch on the server.** Server Components call a feature's `*.api.ts`. No
   initial data fetching in `useEffect`. Browser reads use TanStack Query, never
   `useEffect` + `fetch`.
2. **Client code never imports `*.api.ts`** or any server-only module. Client
   components receive data as props or call a Server Action.
3. **No direct `fetch` in pages or components.** Go through the feature API, which
   uses `src/shared/api/http.ts`.
4. **Validate at the boundary:** API responses, `searchParams`, and Server Action
   input. Hand-written guards are fine; do not add a validation library without
   approval.
5. **Never trust client-sent prices or totals** for orders. The server recomputes.
6. **Never leak raw backend errors** to the UI. Map them to Persian messages.
7. Secrets and the backend URL stay server-side. No `NEXT_PUBLIC_` for secrets.

## 3. The HTTP client

`src/shared/api/http.ts` exports:

- `apiRequest<T>(baseUrl, path, init?)`, where `init` may include
  `token` (sent as `Authorization: Bearer <token>`) and `next`.
- `ApiError(code, message, status, fields?)`.

Behaviour:

- Default is `cache: "no-store"`.
- Success body is the envelope `{ data, meta }`. `apiRequest` returns `data`.
- Error body is `{ error: { code, message, fields } }` and becomes an `ApiError`.
  If the body cannot be parsed, the code is `INTERNAL_ERROR` and the message is a
  generic Persian one.
- `204` returns `undefined`.

The access token lives in the httpOnly cookie `hedwig_access_token` and is read
on the server only.

## 4. Caching API calls

Under Cache Components, caching is opt-in per function. Do **not** rely on
`fetch` options for catalog caching. Wrap the data function:

```ts
export async function getProduct(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  // read mock now, backend later
}
```

- Catalog data: cached, tagged `catalog`.
- Account, cart, orders, payments, admin: never cached. They use
  `no-store` and dynamic rendering.
- Invalidation rules: [`rendering.md`](./rendering.md) section 4.

> The older text that suggested `next: { revalidate: 300, tags: ["catalog"] }` on
> `fetch` was written for the pre-Cache-Components model. Prefer `"use cache"`.
> If a backend call must use `fetch` caching options, confirm against
> `01-app/01-getting-started/08-caching.md` first.

## 5. Server Actions (mutations)

Pattern (see `src/features/account/account.actions.ts`):

```ts
"use server";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fields?: Record<string, string> };

export async function updateThing(input: ThingInput): Promise<ActionResult> {
  // 1. validate input
  // 2. call the service (never fetch directly)
  // 3. revalidate exactly what changed
  // 4. catch expected errors and return { ok: false, message }
}
```

- Actions live in `<feature>.actions.ts` and are safe to import from client
  components.
- On the client, call them inside `startTransition` (or `useActionState`) and
  show pending state.
- Log unexpected errors on the server with context but no secrets or tokens.
- Use `updateTag` when the user must see their change immediately, and
  `revalidatePath` for a specific private path.

## 6. Recipe: wire a real endpoint

1. Find the endpoint and payload in [`api-contract.md`](./api-contract.md).
2. Add or update the DTO in `features/<name>/<name>.types.ts` (one definition).
3. Implement the call in `features/<name>/<name>.api.ts` with `apiRequest`. Map
   the envelope to the type the UI already uses.
4. Keep the mock behind the same interface.
5. Select the implementation by environment variable, not `NODE_ENV`:

```ts
const apiUrl = process.env.HEDWIG_API_URL?.replace(/\/$/, "");
export const service = apiUrl ? new HttpBackend(apiUrl) : new MockBackend();
```

6. Decide caching with [`rendering.md`](./rendering.md).
7. Test success, 401, 404, 422, 500, empty and slow responses.
8. Update `api-contract.md` if the contract changed.

Suggested order of domains: auth, account, catalog, checkout/orders/payments,
admin.

## 7. Auth and tokens

- Session layer is NextAuth (Auth.js v5). Details: [`auth-flow.md`](./auth-flow.md).
- Never put access or refresh tokens in the client session.
- On `401`, send the user to `/login?next=<current-path>`.

## 8. Error and empty states

Every data-driven screen handles loading, empty, error and unauthorized states.
Note that there is no `loading.tsx` or `global-error` yet; see
[`known-gaps.md`](./known-gaps.md). `src/app/error.tsx` and `not-found.tsx` exist.
