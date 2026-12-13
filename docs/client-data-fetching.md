# Client-Side Data Fetching (axios + TanStack Query)

**Owns:** when and how the browser fetches data: the axios client, TanStack Query
setup, query keys, mutations, hydration from Server Components, and cache
coordination with Next.js. Server-side fetching, Server Actions and the backend
wiring recipe stay in [`data-fetching.md`](./data-fetching.md).

> **Status: target state.** `axios` and `@tanstack/react-query` are approved for
> this project but **not installed yet**, and no client query exists in `src/`.
> Install them when the first client query is built (see section 12). Until then
> follow the rules in `data-fetching.md`.

Sources this doc is based on (checked 2026-12-13): the Next.js guide
[Client-side data fetching with TanStack Query](https://nextjs.org/docs/app/guides/client-side-data-fetching/tanstack-query),
the TanStack [Advanced Server Rendering](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
guide, TkDodo's [Query Options API](https://tkdodo.eu/blog/the-query-options-api) and
[Effective Query Keys](https://tkdodo.eu/blog/effective-react-query-keys), and the
[bulletproof-react](https://github.com/alan2207/bulletproof-react) api-client.
Where this doc departs from a source, it says why.

## 1. When to use it (and when not to)

Server-first is still the rule. Client fetching is an exception for data that
cannot be known at render time.

| Need | Use | Not |
| --- | --- | --- |
| Initial page content, anything SEO-relevant (catalog, product, info) | Server Component + `"use cache"` ([`rendering.md`](./rendering.md)) | React Query |
| Per-user initial content (account pages) | Dynamic Server Component | React Query |
| Data that appears **after an interaction**: search suggestions, "load more", live availability, polling order status | `useQuery` / `useInfiniteQuery` | `useEffect` + `fetch` |
| Server-rendered first view that the browser must then keep fresh | Prefetch on the server + `HydrationBoundary` (section 8) | Fetching twice |
| Writes that need instant UI (optimistic) | `useMutation` wrapping a Server Action (section 7) | Hand-written state |
| Cart, checkout draft, filter state | React state / `localStorage` / URL | React Query |

Hard rules:

1. Never fetch initial, indexable content on the client. Crawlers and LCP need it
   in the server HTML.
2. Never use `useEffect` + `fetch`/`axios` for reads. Use TanStack Query.
3. Do not use React Query as a global store for UI state.

## 2. Architecture

```text
Component ──useQuery──▶ queryOptions (feature .queries.ts)
                           └─ queryFn ─▶ request fn (feature .requests.ts)
                                            └─▶ axios instance (shared/api/axios-client.ts)
                                                   └─▶ same-origin Route Handler  /api/...
                                                          └─▶ feature *.api.ts ─▶ apiRequest ─▶ backend
```

**The browser never talks to the backend directly, and never sees the access
token.** The token is the httpOnly cookie `hedwig_access_token`; browser code
cannot read it, and `HEDWIG_API_URL` is server-only. So client reads go to a
same-origin **Route Handler** (a thin backend-for-frontend) under `src/app/api/`,
which reads the cookie and calls the backend through the existing server client
(`src/shared/api/http.ts`). This is also the pattern the Next.js guide uses.

Route Handlers return the same envelope the backend does (`{ data, meta }` or
`{ error: { code, message, fields } }`), so the axios layer is identical for every
feature. See `01-app/01-getting-started/15-route-handlers.md` and
`02-guides/backend-for-frontend.md` in the installed Next docs.

Why not call the backend straight from the browser: it would leak the backend URL,
force CORS, and need the token in JS (or `withCredentials` across origins).
Revisit only if the backend is same-site and the team accepts that trade-off.

## 3. Files and naming

Follows the existing dot-suffix convention ([`architecture.md`](./architecture.md)).

| File | Contains | Imported from |
| --- | --- | --- |
| `src/shared/api/api-error.ts` | `ApiError` (moved out of `http.ts`, re-exported there). No server-only imports. | server and client |
| `src/shared/api/axios-client.ts` | The axios instance, interceptors, typed `get`/`post`/`patch`/`del` helpers | client code only |
| `src/shared/api/query-client.ts` | `getQueryClient()` and default options | provider, server prefetch |
| `src/shared/api/query-provider.tsx` | `"use client"` `QueryProvider` | route layouts |
| `src/features/<f>/<f>.requests.ts` | Typed axios calls for that feature | `.queries.ts`, `.mutations.ts` |
| `src/features/<f>/<f>.queries.ts` | Key factory + `queryOptions` (client-safe, no `server-only`) | components, server prefetch |
| `src/features/<f>/<f>.mutations.ts` | `"use client"` `useMutation` hooks | components |
| `src/app/api/<f>/.../route.ts` | Thin Route Handler: validate, call `<f>.api.ts`, return envelope | browser only |

Rules:

- `.requests.ts`, `.queries.ts` and `.mutations.ts` are exported from the feature's
  **`client.ts`** barrel, never from `index.ts` (which is server-safe).
- `.queries.ts` must not import `*.api.ts`, `next/headers` or anything server-only,
  so the server can reuse the same `queryOptions` to prefetch.
- Route Handlers stay thin like pages: no business logic, no direct `fetch`.
- One feature owns each query key namespace.

## 4. The axios client

```ts
// src/shared/api/axios-client.ts
import axios, { type AxiosRequestConfig } from "axios";
import { ApiError } from "@/shared/api/api-error";

type Envelope<T> = { data: T; meta?: unknown };
type ErrorEnvelope = {
  error?: { code?: string; message?: string; fields?: Record<string, string> };
};

export const apiClient = axios.create({
  baseURL: "/api", // same-origin Route Handlers; never the backend URL
  timeout: 15_000,
  headers: { Accept: "application/json" },
});

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  if (!axios.isAxiosError(error) || axios.isCancel(error)) {
    return Promise.reject(error); // aborted requests are not failures
  }
  const body = error.response?.data as ErrorEnvelope | undefined;
  const status = error.response?.status ?? 0;
  const apiError = new ApiError(
    body?.error?.code ?? (error.response ? "INTERNAL_ERROR" : "NETWORK_ERROR"),
    body?.error?.message ??
      (error.response ? "خطای غیرمنتظره رخ داد." : "اتصال به سرور برقرار نشد."),
    status,
    body?.error?.fields,
  );
  if (status === 401 && typeof window !== "undefined") {
    const here = `${window.location.pathname}${window.location.search}`;
    if (!window.location.pathname.startsWith("/login")) {
      window.location.assign(`/login?next=${encodeURIComponent(here)}`);
    }
  }
  return Promise.reject(apiError);
});

export async function get<T>(path: string, config?: AxiosRequestConfig) {
  const res = await apiClient.get<Envelope<T>>(path, config);
  return res.data.data;
}
// Add post/patch/del the same way. Keep them thin.
```

Why it differs from bulletproof-react's `api-client.ts`:

- It does not toast from the interceptor. Showing messages is the component's job
  (it knows the context), and a global store import couples the HTTP layer to UI.
- It converts every failure to the project's `ApiError`, the same class the server
  uses, so error handling is one code path.
- It does not unwrap `response.data` in the interceptor, because that breaks axios
  typings. Typed helpers unwrap the envelope instead.
- `withCredentials` is not needed: the requests are same-origin, so the browser
  sends cookies by default.

Rules:

- **Never** add an `Authorization` header or read a token in browser code.
- Always forward the abort `signal` (section 5) so cancelled queries stop.
- Keep the `/login?next=` redirect consistent with `src/proxy.ts` and the
  same-origin check in `safeNextPath`.
- Errors shown to users are Persian and never raw backend text beyond the envelope
  `message`.

## 5. Query client, provider and defaults

```ts
// src/shared/api/query-client.ts
import { defaultShouldDehydrateQuery, QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/shared/api/api-error";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000, // > 0 so hydrated data is not refetched immediately
        refetchOnWindowFocus: false,
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status >= 400 && error.status < 500) &&
          failureCount < 2, // never retry 4xx
      },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) || query.state.status === "pending",
        shouldRedactErrors: () => false, // TanStack: Next.js needs server errors to detect dynamic pages
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient(); // fresh per request
  browserQueryClient ??= makeQueryClient(); // one per browser tab
  return browserQueryClient;
}
```

```tsx
// src/shared/api/query-provider.tsx
"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { getQueryClient } from "@/shared/api/query-client";

export function QueryProvider({ children }: { children: ReactNode }) {
  // Do not use useState here: React discards state if the first render suspends.
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}
```

- Pending-query dehydration needs TanStack Query **5.40.0 or later**.
- Mount `QueryProvider` in the **nearest shared layout** that needs it (for example
  `src/app/products/layout.tsx`), not automatically in the root layout. That keeps
  the library out of pages that do not use it. If the header (global search
  suggestions) needs it, mount it in the root layout instead and say so here.
- Defaults are recommendations. Change `staleTime` per query with `queryOptions`;
  account data is usually shorter than catalog data.
- Never persist the query cache of private data (no `localStorage` persister for
  account, orders or addresses).
- **On logout call `queryClient.clear()`** (in `logout-button.tsx`) so the next
  person on a shared browser cannot see cached private data.
- Devtools (`@tanstack/react-query-devtools`) are optional, development only, and
  must be loaded lazily. The repo uses Biome, so the TanStack ESLint plugin does
  not apply.

## 6. Queries: keys, options and hooks

Use one **key factory + `queryOptions`** object per feature, in `<f>.queries.ts`
(TkDodo's recommended v5 pattern). The key and the function live together because
the key declares the function's dependencies.

```ts
// src/features/catalog/catalog.queries.ts
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { fetchProduct, fetchSuggestions } from "./catalog.requests";

export const catalogQueries = {
  all: () => ["catalog"] as const,
  suggestions: (term: string) =>
    queryOptions({
      queryKey: [...catalogQueries.all(), "suggestions", term] as const,
      queryFn: ({ signal }) => fetchSuggestions(term, signal), // forwards cancellation
      enabled: term.length >= 2,
      staleTime: 60_000,
    }),
  detail: (slug: string) =>
    queryOptions({
      queryKey: [...catalogQueries.all(), "detail", slug] as const,
      queryFn: ({ signal }) => fetchProduct(slug, signal),
    }),
};
```

```ts
// src/features/catalog/catalog.requests.ts
import { get } from "@/shared/api/axios-client";
import type { Product } from "./catalog.types";

export const fetchProduct = (slug: string, signal?: AbortSignal) =>
  get<Product>(`/catalog/products/${encodeURIComponent(slug)}`, { signal });
```

```tsx
"use client";
const { data, isPending, error } = useQuery(catalogQueries.suggestions(term));
```

Rules:

- **Keys are arrays**, hierarchical (`[feature, kind, ...params]`), and include
  every variable the function uses. Treat a key like a dependency array: change the
  state and let the key drive the refetch. Do not call `refetch()` with new
  arguments.
- Build keys only through the factory. No inline `queryKey: [...]` in components.
- Components call `useQuery(featureQueries.x(...))` directly. Do not wrap it in a
  custom hook that adds nothing. Write a hook only when it does extra work.
- Type the data in `.requests.ts` (`get<Product>`); `queryOptions` carries it
  through, so `getQueryData` is typed.
- Validate responses at the boundary if the shape is not guaranteed by the
  contract (hand-written guards, as elsewhere in the repo).
- `enabled` for queries that depend on input; `placeholderData: keepPreviousData`
  for paginated or filtered lists; `useInfiniteQuery` for "load more" (prefetch
  only the first page on the server).
- Pass `signal` to axios so typing quickly cancels the previous request.

Loading and error states are mandatory (see `architecture.md` section 9):
`isPending` shows a skeleton, `error` shows a Persian message with retry, empty
data shows an explanation. With `useSuspenseQuery`, put it under `<Suspense>` and
an error boundary (`error.tsx` or a local one).

## 7. Mutations

Writes use **Server Actions** (existing pattern, [`data-fetching.md`](./data-fetching.md)
section 5). Wrap them in `useMutation` when you want optimistic UI, retries or a
shared pending state. Use axios + a Route Handler for a write only when a Server
Action does not fit.

```tsx
// src/features/account/account.mutations.ts
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removeFavoriteAction } from "./account.actions";
import { accountQueries } from "./account.queries";

export function useRemoveFavorite() {
  const queryClient = useQueryClient();
  const key = accountQueries.favorites().queryKey;

  return useMutation({
    mutationFn: async (slug: string) => {
      const result = await removeFavoriteAction(slug);
      if (!result.ok) throw new Error(result.message); // actions return {ok:false}; make onError fire
      return result;
    },
    onMutate: async (slug) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      queryClient.setQueryData(key, (old) => old?.filter((f) => f.slug !== slug));
      return { previous };
    },
    onError: (_err, _slug, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
```

(The action name and result shape above are illustrative; match the real
`account.actions.ts`.)

- Server Actions return `{ ok, message }` instead of throwing. `mutationFn` must
  **throw when `ok` is false**, or `onError` and rollback never run.
- Optimistic pattern: `cancelQueries` → snapshot → `setQueryData` → roll back in
  `onError` → `invalidateQueries` in `onSettled`.
- Invalidate by the factory's prefix (`catalogQueries.all()`) to refresh a whole
  feature, or by a specific key.
- **Do not use a Server Action as a `queryFn`.** Actions run one at a time, so
  reads would queue behind each other (TanStack's SSR guide warns about this).
- Do not trust client values for money (see [`known-gaps.md`](./known-gaps.md)).

## 8. Hydration from a Server Component

Use this when the first view needs the data (so it must be in the HTML) **and** the
browser should keep it fresh. Pattern from the TanStack and Next.js guides:

```tsx
// page.tsx (Server Component)
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/shared/api/query-client";
import { catalogQueries } from "@/features/catalog";   // queryOptions, client-safe

export default function Page() {
  const queryClient = getQueryClient();                  // fresh per request on the server
  void queryClient.prefetchQuery(catalogQueries.detail("royal-canin")); // not awaited: streams
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductView slug="royal-canin" />               {/* client: useSuspenseQuery(...) */}
    </HydrationBoundary>
  );
}
```

Rules:

- The server and the client component use the **same `queryOptions`**; that is why
  they live in `.queries.ts`.
- **Do not await prefetches you do not need to block on**; awaiting nested ones
  creates a server waterfall. Prefetch in parallel, higher in the tree.
- Prefetch only; do not also render that data in a Server Component from the same
  query result. Treat the Server Component as a cache warmer, not a second reader.
- Override `queryFn` on the server to call the feature's server API directly
  (`getProduct(slug)`), because the Route Handler's relative URL only resolves in
  the browser.
- **Cache Components caveats (this repo has `cacheComponents: true`):**
  - Client Components are prerendered. A query that runs during the initial render
    must sit under `<Suspense>`, or the build can fail with a current-time
    prerender error.
  - `dehydrate()` reads the current time, which breaks prerendering of cached
    pages. For **cached** server data use the "prerenderable hydration state"
    helper in the Next.js guide (cache the timestamp with the same tags as the
    data). For **dynamic** pages (account), plain `dehydrate()` is fine.
- For public catalog pages, prefer plain Server Components. Add hydration only if
  the browser genuinely needs to refresh that data.

## 9. Keeping two caches in sync

The server has the Next.js cache (`"use cache"`, tags). The browser has the
TanStack cache. They are separate. For data that is both cached on the server and
queried on the client, share one cache contract (key + tag) so a mutation can
update both:

```ts
export const productCache = {
  key: (slug: string) => ["catalog", "detail", slug] as const,
  tag: (slug: string) => `product:${slug}`,   // used by cacheTag() on the server
};
```

- The Server Action calls `updateTag(tag)` (server cache); the client updates or
  invalidates `key` (browser cache).
- TanStack `staleTime` does **not** need to match `cacheLife`.
- This repo currently tags everything `"catalog"`. Finer tags are only needed once
  admin mutations exist. See [`rendering.md`](./rendering.md) section 4.

## 10. Security and privacy

- No tokens, secrets or backend URLs in browser code, query keys or axios config.
- Private data (account, orders, addresses, cart tied to a user) is never cached
  across users: clear the query client on logout and never persist it.
- Route Handlers re-check authentication and input on every call; they are public
  endpoints. Never rely on the client having been logged in.
- Validate query params in Route Handlers; never forward raw client input to the
  backend without checking it.
- Do not return raw backend errors from Route Handlers; map to the envelope.
- Admin Route Handlers need a server-side role check (admin has no guard yet, see
  [`known-gaps.md`](./known-gaps.md)).

## 11. Checklist: adding a client query

- [ ] Is client fetching justified (section 1)? If the content is indexable or the
      initial view, use a Server Component instead.
- [ ] Route Handler under `src/app/api/<feature>/` returns the standard envelope,
      validates input, checks auth if private, and is not cached across users.
- [ ] `<f>.requests.ts` typed function using `get`/`post`, forwarding `signal`.
- [ ] `<f>.queries.ts` key factory + `queryOptions`, no server-only imports.
- [ ] Exported from `client.ts`, not `index.ts`.
- [ ] Provider mounted in the nearest layout that needs it.
- [ ] Loading, empty, error (Persian) and unauthorized states handled.
- [ ] Under `<Suspense>` if it runs during the initial render.
- [ ] Mutations throw on `ok: false`, roll back on error, invalidate on settle.
- [ ] Logout clears the cache.
- [ ] `pnpm lint` and `pnpm build` pass; Network tab shows no duplicate or
      backend-direct requests.

## 12. Installation (first use only)

Adding dependencies needs the user's go-ahead; this feature is approved in
principle. When building the first client query:

```bash
pnpm add axios @tanstack/react-query
pnpm add -D @tanstack/react-query-devtools   # optional
```

Then: move `ApiError` into `src/shared/api/api-error.ts` (re-export from `http.ts`),
add the files in section 3, and update this doc's status line, `env.md` if a new
variable appears, and remove the matching entry from
[`known-gaps.md`](./known-gaps.md).
