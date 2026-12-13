# API Contract v1

**Owns:** the wire contract (endpoints, payloads, errors). How the frontend calls
it is in [`data-fetching.md`](./data-fetching.md).
**Status:** design contract. Backend service not connected yet. Only the account
domain has a typed HTTP adapter in the frontend; nothing else calls these
endpoints yet. Do not assume an endpoint exists because it is listed here.
**Audience:** backend engineers + frontend engineers + AI agents.
**Companion:** [`data-model.md`](./data-model.md) for entities and invariants.

This document is the wire contract. The frontend already contains a typed
adapter for the **account** domain (`src/features/account/account.api.ts`) with a mock and
an HTTP implementation. The same pattern is used for the remaining domains when
they are connected.

---

## 1. Global conventions

### 1.1 Base URL and versioning

```text
Production:  https://api.hedwig.com/v1
Staging:     https://api.staging.hedwig.com/v1
Local:       http://localhost:4000/v1
```

- The version is part of the path (`/v1`).
- Breaking changes require `/v2`; additive fields are allowed in `v1`.
- All endpoints are JSON over HTTPS.

### 1.2 Headers

| Header | Direction | Notes |
| --- | --- | --- |
| `Content-Type: application/json; charset=utf-8` | request | All JSON bodies |
| `Accept: application/json` | request | |
| `Authorization: Bearer <accessToken>` | request | Optional for web (cookie is primary); required for mobile/future clients |
| `Cookie: hedwig_access_token=...` | request | Web session (httpOnly) |
| `Accept-Language: fa-IR` | request | Error messages/localized content |
| `X-Request-Id` | request/response | Client-generated UUID; echoed by server |
| `Idempotency-Key` | request | Required for `POST /orders`, `POST /payments/initiate` |
| `X-Admin-Token` / admin cookie | request | Admin routes only |

### 1.3 Success envelope

Every success response uses:

```json
{
  "data": {},
  "meta": {}
}
```

- `meta` is present for lists/pagination and may be omitted for single resources.
- `204 No Content` is used for deletes/logout and has no body.
- HTTP status codes are meaningful: `200`, `201`, `204`, `400`, `401`, `403`,
  `404`, `409`, `410`, `422`, `429`, `500`, `503`.

### 1.4 Error envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "شماره موبایل معتبر نیست.",
    "fields": {
      "phone": "شماره باید با ۰۹ شروع شود و ۱۱ رقم باشد."
    },
    "requestId": "req_01J8Z3K4T9"
  }
}
```

Rules:

- `code` is stable and machine-readable (see §1.10).
- `message` is user-safe Persian. Never include stack traces or SQL.
- `fields` is optional and only for validation errors.
- `requestId` is always present, including `500`s, for support correlation.

### 1.5 Pagination

Query:

```text
?page=1&limit=20
```

Response:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 137,
    "totalPages": 7,
    "hasNext": true
  }
}
```

- `limit` default `20`, max `60`.
- `page` is 1-based.
- Admin tables may request `limit=100`.

### 1.6 Money

- Integer **Toman**, no decimals: `2490000`.
- Never send formatted strings (`"۲.۴۹۰.۰۰۰"`); formatting is a UI concern.
- Discounts are computed server-side.
- `total = subtotal - discount + shippingCost + tax`.

### 1.7 Dates and times

- Canonical API dates are ISO 8601 UTC: `"2026-12-10T12:30:00.000Z"`.
- **Exception:** account UI DTOs use pre-formatted `date`/`time` strings to match
  the current components (see §7). New endpoints use ISO.
- The UI converts ISO to Jalali with `Intl` (Persian calendar).

### 1.8 Identifiers

- All IDs are strings.
- Public order number: `code` (6–10 digits or `HDW-XXXXXXXX`).
- Slugs are lowercase ASCII with hyphens, stable once published.

### 1.9 Idempotency and concurrency

- `POST /orders` and `POST /payments/initiate` require `Idempotency-Key`.
- Replaying the same key with the same body returns the original response.
- Same key with a different body → `409 IDEMPOTENCY_CONFLICT`.
- Order creation must reserve stock atomically; never oversell.

### 1.10 Error codes

| HTTP | Code | Meaning |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Malformed body/query |
| 401 | `UNAUTHORIZED` | Missing/expired session |
| 403 | `FORBIDDEN` | Authenticated but not allowed |
| 404 | `NOT_FOUND` | Resource does not exist |
| 409 | `CONFLICT` | State conflict (duplicate slug/SKU, invalid transition) |
| 409 | `OUT_OF_STOCK` | Requested quantity unavailable |
| 409 | `IDEMPOTENCY_CONFLICT` | Key reused with different payload |
| 410 | `OTP_EXPIRED` | OTP challenge expired/consumed |
| 422 | `OTP_INVALID` | Wrong OTP code |
| 422 | `COUPON_INVALID` | Unknown/inactive coupon |
| 422 | `COUPON_EXPIRED` | Coupon outside its window |
| 422 | `PAYMENT_FAILED` | Gateway declined |
| 429 | `RATE_LIMITED` | Too many requests; see `Retry-After` |
| 500 | `INTERNAL_ERROR` | Unexpected server error |
| 503 | `SERVICE_UNAVAILABLE` | Dependency down (SMS/gateway/DB) |

### 1.11 Rate limits

| Scope | Limit |
| --- | --- |
| OTP request | 1 per phone / 60s, 5 per hour |
| OTP verify | 5 attempts per challenge |
| Login | 10 per IP / 10 min |
| Reviews | 5 per user / day |
| Checkout quote | 60 per IP / min |
| Order creation | 10 per user / hour |
| General API | 120 per IP / min |

Return `429` with `Retry-After` seconds.

### 1.12 Caching

| Domain | Cache policy |
| --- | --- |
| Categories, brands, products, product detail, home | `public, s-maxage=300, stale-while-revalidate=3600` + `ETag` |
| Search suggestions | `public, s-maxage=60` |
| Auth, account, cart, checkout, orders, payments, admin | `no-store` |

Catalog responses must include `ETag`; support `If-None-Match` → `304`.

### 1.13 Security

- Web session cookie: `hedwig_access_token`, `HttpOnly`, `Secure`,
  `SameSite=Lax`, `Path=/`, short-lived access token (15–30 min).
- Refresh cookie: `hedwig_refresh_token`, `HttpOnly`, `Secure`, `SameSite=Lax`,
  `Path=/v1/auth`, 30 days, rotated on every refresh.
- Admin session: separate cookie `hedwig_admin_token` or a `role` claim checked
  server-side on every `/admin/*` route.
- Mutations require same-site cookies; validate `Origin`/`Referer` as CSRF
  defense. Do not rely on `localStorage` for authorization.
- Never expose customer PII in public catalog responses.

### 1.14 Health

```http
GET /health
```

```json
{ "data": { "status": "ok", "version": "1.0.0", "time": "2026-12-10T12:00:00.000Z" } }
```

---

## 2. Authentication

> **Frontend implementation:** Auth.js (NextAuth v5) is wired with a mock
> Credentials provider. The login/sign-up UX, session shape, proxy protection,
> and the step-by-step backend integration are documented in
> [`auth-flow.md`](./auth-flow.md). Keep the request/response shapes below as the
> backend contract.

### 2.1 Request OTP

```http
POST /auth/otp/request
```

```json
{
  "phone": "09123456789",
  "purpose": "login"
}
```

`purpose`: `login` | `register`.

Response `200`:

```json
{
  "data": {
    "challengeId": "otp_01J8Z3K4T9",
    "expiresIn": 120,
    "resendAfter": 60,
    "isNewUser": false
  }
}
```

Errors: `400 VALIDATION_ERROR`, `429 RATE_LIMITED` (with `retryAfter` in
`meta` and `Retry-After` header).

### 2.2 Verify OTP

```http
POST /auth/otp/verify
```

```json
{
  "challengeId": "otp_01J8Z3K4T9",
  "code": "123456"
}
```

Response `200` + `Set-Cookie`:

```json
{
  "data": {
    "user": {
      "id": "usr_1001",
      "firstName": "رمضان",
      "lastName": "محمدگلی",
      "phone": "09123456789",
      "email": "ramazan@example.com",
      "nationalId": "0012345678",
      "birthDate": "1370/04/12",
      "gender": "male",
      "avatar": null
    },
    "isNewUser": false,
    "expiresIn": 1800
  }
}
```

- 5 wrong attempts → challenge invalidated (`422 OTP_INVALID`).
- Expired/consumed → `410 OTP_EXPIRED`.
- On `isNewUser: true`, create the account and return the same shape.

### 2.3 Refresh

```http
POST /auth/refresh
```

Rotates the refresh token, returns a new access cookie.

```json
{ "data": { "expiresIn": 1800 } }
```

### 2.4 Logout

```http
POST /auth/logout
```

Clears both cookies. `204`.

### 2.5 Current user

```http
GET /auth/me
```

```json
{
  "data": {
    "user": { "id": "usr_1001", "firstName": "رمضان", "lastName": "محمدگلی", "phone": "09123456789", "email": "ramazan@example.com", "nationalId": "0012345678", "birthDate": "1370/04/12", "gender": "male", "avatar": null },
    "roles": ["customer"]
  }
}
```

Admin check (server-side):

```http
GET /admin/auth/me
```

```json
{
  "data": {
    "admin": { "id": "adm_1", "name": "مدیر هدویگ", "email": "admin@hedwig.com", "role": "owner" },
    "roles": ["owner"]
  }
}
```

---

## 3. Catalog (public, cacheable)

All catalog endpoints are public unless marked. `401` is not expected here.

### 3.1 Categories

```http
GET /categories
```

```json
{
  "data": [
    {
      "id": "dog",
      "title": "سگ",
      "subtitle": "غذا، تشویقی و لوازم",
      "image": "/images/categories/dog.svg",
      "imageAlt": "تصویر دسته‌بندی محصولات سگ",
      "href": "/products?category=dog"
    }
  ]
}
```

The shape matches `Category` in `src/features/catalog/catalog.types.ts`.

### 3.2 Brands

```http
GET /brands
```

```json
{
  "data": [
    { "id": "royal-canin", "title": "Royal Canin", "slug": "royal-canin", "logo": null, "products": 12 }
  ]
}
```

The home brand strip currently accepts a string array; the adapter maps
`title`.

### 3.3 Products list

```http
GET /products?page=1&limit=20&q=food&category=cat&brand=royal-canin,vitabif&min=0&max=5000000&sort=popular&inStock=true&badge=special
```

Query parameters:

| Param | Type | Notes |
| --- | --- | --- |
| `q` | string | Search in title, brand, category, tags |
| `category` | string | Category slug (`dog`, `cat`, `bird`, `fish`, `small-pet`, `care`) |
| `brand` | string | Comma-separated brand slugs |
| `min` / `max` | integer | Price in Toman |
| `sort` | enum | `popular`, `newest`, `price-asc`, `price-desc`, `rating`, `discount` |
| `inStock` | boolean | `true` hides stock = 0 |
| `badge` | enum | `special`, `new`, `bestseller` |
| `special` | boolean | Only special offers |
| `page` / `limit` | integer | See §1.5 |

Response `200`:

```json
{
  "data": [
    {
      "slug": "cat-food-royal-canin-indoor-7",
      "title": "غذای خشک گربه رویال کینین ایندور ۷+",
      "shortTitle": "غذای خشک گربه رویال کینین ایندور ۷+",
      "brand": "Royal Canin",
      "category": "cat",
      "categoryLabel": "غذای گربه",
      "price": 3250000,
      "oldPrice": 4100000,
      "images": [
        { "src": "/images/products/royal-canin-indoor-bag.png", "alt": "غذای خشک گربه رویال کینین" }
      ],
      "badge": "پیشنهاد ویژه",
      "rating": 4.8,
      "reviewCount": 126,
      "stock": 41,
      "tags": ["گربه", "غذای خشک"]
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 137, "totalPages": 7, "hasNext": true }
}
```

This is the `CatalogProduct` shape. The backend can store richer data
internally; this projection is what the grid consumes.

### 3.4 Product detail

```http
GET /products/{slug}
```

```json
{
  "data": {
    "slug": "cat-food-royal-canin-indoor-7",
    "title": "غذای خشک گربه رویال کینین ایندور ۷+",
    "shortTitle": "غذای خشک گربه رویال کینین ایندور ۷+",
    "brand": "Royal Canin",
    "category": "cat",
    "categoryLabel": "غذای گربه",
    "price": 3250000,
    "oldPrice": 4100000,
    "images": [
      { "src": "/images/products/royal-canin-indoor-bag.png", "alt": "غذای خشک گربه رویال کینین" }
    ],
    "badge": "پیشنهاد ویژه",
    "special": true,
    "bestseller": false,
    "rating": 4.8,
    "reviewCount": 126,
    "stock": 41,
    "shortDescription": "غذای کامل و متعادل برای گربه‌های بالغ...",
    "description": "<p>...</p>",
    "features": [{ "label": "وزن", "value": "۲ کیلوگرم" }],
    "specs": [{ "label": "رده سنی", "value": "بالغ" }],
    "reviews": [
      {
        "author": "سارا محمدی",
        "date": "۱۲ مرداد ۱۴۰۵",
        "body": "کیفیت محصول عالی بود...",
        "likes": 5,
        "dislikes": 0
      }
    ],
    "tags": ["گربه", "غذای خشک"]
  }
}
```

`404 NOT_FOUND` for unknown/unpublished slugs.

### 3.5 Related products

```http
GET /products/{slug}/related?limit=8
```

```json
{ "data": [ /* CatalogProduct[] */ ] }
```

Same category, excludes the current slug.

### 3.6 Product reviews

```http
GET /products/{slug}/reviews?page=1&limit=10&sort=newest
```

```json
{
  "data": [
    { "id": "rev_1", "author": "سارا محمدی", "rating": 5, "body": "کیفیت عالی...", "date": "۱۲ مرداد ۱۴۰۵", "likes": 5, "dislikes": 0 }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 126,
    "totalPages": 13,
    "hasNext": true,
    "summary": { "average": 4.8, "count": 126, "distribution": { "5": 90, "4": 24, "3": 8, "2": 3, "1": 1 } }
  }
}
```

Create review (auth required):

```http
POST /products/{slug}/reviews
Authorization: Bearer <token>
```

```json
{ "rating": 5, "body": "محصول بسیار خوبی بود و گربه‌ام دوست داشت." }
```

Response `201`:

```json
{ "data": { "id": "rev_2", "status": "pending" } }
```

Only `approved` reviews are returned publicly. Validation:
`rating` integer 1–5, `body` 10–1000 characters, one review per user/product.

### 3.7 Home payload (optional, recommended)

```http
GET /home
```

```json
{
  "data": {
    "heroSlides": [],
    "categories": [ /* Category[] */ ],
    "specialOffers": [ /* CatalogProduct[] */ ],
    "bestSellers": [ /* CatalogProduct[] */ ],
    "newArrivals": [ /* CatalogProduct[] */ ],
    "dogProducts": [ /* CatalogProduct[] */ ],
    "catProducts": [ /* CatalogProduct[] */ ],
    "brands": [ /* Brand[] */ ],
    "banners": []
  }
}
```

If this endpoint is not implemented in v1, the frontend keeps using local hero
assets and the catalog endpoints.

### 3.8 Search suggestions

```http
GET /search/suggestions?q=royal&limit=6
```

```json
{
  "data": [
    { "type": "product", "label": "غذای خشک گربه رویال کینین", "slug": "cat-food-royal-canin-indoor-7", "image": "/images/products/royal-canin-indoor-bag.png" },
    { "type": "category", "label": "غذای گربه", "slug": "cat" }
  ]
}
```

### 3.9 Newsletter

```http
POST /newsletter
```

```json
{ "phone": "09123456789", "source": "footer" }
```

```json
{ "data": { "subscribed": true } }
```

Idempotent for an existing active phone.

### 3.10 Reference data

```http
GET /reference/shipping-methods
```

```json
{
  "data": [
    { "id": "pishtaz", "title": "ارسال با پست پیشتاز", "description": "تحویل ۲ تا ۴ روز کاری", "price": 199000, "estimatedDays": { "min": 2, "max": 4 }, "active": true },
    { "id": "tipax", "title": "ارسال با پست تیپاکس", "description": "تحویل ۱ تا ۲ روز کاری", "price": 259000, "estimatedDays": { "min": 1, "max": 2 }, "active": true }
  ]
}
```

```http
GET /reference/provinces
```

```json
{ "data": ["تهران", "البرز", "اصفهان", "خراسان رضوی", "فارس"] }
```

The frontend currently uses `src/features/checkout/checkout.constants.ts` constants; the adapter can
prefer the API when available.

---

## 4. Cart (optional server cart)

The current cart is local (`localStorage`). These endpoints are optional for v1
but recommended for cross-device carts. If implemented, the client keeps the
local cart for guests and merges after login.

### 4.1 Get cart

```http
GET /cart
```

```json
{
  "data": {
    "lines": [
      {
        "productId": "prd_1",
        "slug": "cat-food-royal-canin-indoor-7",
        "title": "غذای خشک گربه رویال کینین ایندور ۷+",
        "image": "/images/products/royal-canin-indoor-bag.png",
        "price": 3250000,
        "oldPrice": 4100000,
        "qty": 2,
        "stock": 41,
        "lineTotal": 6500000
      }
    ],
    "subtotal": 6500000,
    "count": 2,
    "updatedAt": "2026-12-10T12:30:00.000Z"
  }
}
```

### 4.2 Mutations

| Method | Path | Body |
| --- | --- | --- |
| `POST` | `/cart/items` | `{ "slug": "...", "qty": 1 }` |
| `PATCH` | `/cart/items/{slug}` | `{ "qty": 3 }` |
| `DELETE` | `/cart/items/{slug}` | — |
| `DELETE` | `/cart` | — |
| `POST` | `/cart/merge` | `{ "lines": [{ "slug": "...", "qty": 2 }] }` |

All return the full cart shape from §4.1. `qty: 0` removes the line.
`409 OUT_OF_STOCK` when quantity exceeds stock, with `meta.available`.

---

## 5. Checkout

### 5.1 Quote

```http
POST /checkout/quote
```

```json
{
  "items": [
    { "slug": "cat-food-royal-canin-indoor-7", "qty": 2 },
    { "slug": "cat-wet-food-vitabif-tuna", "qty": 1 }
  ],
  "shippingMethod": "pishtaz",
  "couponCode": "HEDWIG10",
  "address": {
    "province": "تهران",
    "city": "تهران"
  }
}
```

`address` is optional; it enables city-based shipping rules later.

Response `200`:

```json
{
  "data": {
    "items": [
      { "slug": "cat-food-royal-canin-indoor-7", "title": "...", "unitPrice": 3250000, "qty": 2, "lineTotal": 6500000, "oldPrice": 4100000 },
      { "slug": "cat-wet-food-vitabif-tuna", "title": "...", "unitPrice": 1680000, "qty": 1, "lineTotal": 1680000, "oldPrice": 2050000 }
    ],
    "subtotal": 8180000,
    "oldSubtotal": 10250000,
    "discount": 818000,
    "shippingCost": 199000,
    "tax": 0,
    "total": 7561000,
    "coupon": { "code": "HEDWIG10", "type": "percent", "value": 10, "amount": 818000 },
    "freeShippingThreshold": null,
    "warnings": []
  }
}
```

Warnings (non-blocking):

```json
{ "code": "PRICE_CHANGED", "slug": "...", "message": "قیمت این محصول به‌روزرسانی شد." }
{ "code": "STOCK_ADJUSTED", "slug": "...", "available": 3, "message": "تعداد موجودی کاهش یافت." }
{ "code": "OUT_OF_STOCK", "slug": "...", "message": "این محصول موجود نیست." }
```

### 5.2 Validate coupon

```http
POST /coupons/validate
```

```json
{
  "code": "HEDWIG10",
  "subtotal": 8180000,
  "items": [{ "slug": "cat-food-royal-canin-indoor-7", "qty": 2 }]
}
```

```json
{
  "data": {
    "code": "HEDWIG10",
    "type": "percent",
    "value": 10,
    "discount": 818000,
    "maxDiscount": null,
    "expiresAt": "2027-01-01T00:00:00.000Z"
  }
}
```

Errors: `422 COUPON_INVALID`, `422 COUPON_EXPIRED`.

The current UI has hardcoded demo codes `HEDWIG10` (10%) and `HEDWIG20`
(20%) in `src/features/checkout/components/payment-view.tsx`; remove them when the API is
connected.

---

## 6. Orders and payments

### 6.1 Create order

```http
POST /orders
Idempotency-Key: 3f4c2b1a-...
Authorization: Bearer <token>   (optional for guest checkout)
```

```json
{
  "items": [
    { "slug": "cat-food-royal-canin-indoor-7", "qty": 2 }
  ],
  "address": {
    "name": "رمضان محمدگلی",
    "phone": "09123456789",
    "province": "تهران",
    "city": "تهران",
    "postalCode": "1234567890",
    "address": "خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
    "notes": ""
  },
  "shipping": "pishtaz",
  "couponCode": "HEDWIG10",
  "paymentMethod": "zarinpal",
  "note": "لطفاً قبل از ارسال تماس بگیرید."
}
```

Response `201`:

```json
{
  "data": {
    "order": {
      "id": "ord_01J8Z...",
      "code": "254884",
      "status": "pending",
      "subtotal": 8180000,
      "discount": 818000,
      "shippingCost": 199000,
      "tax": 0,
      "total": 7561000,
      "createdAt": "2026-12-10T12:30:00.000Z"
    },
    "payment": {
      "method": "zarinpal",
      "status": "initiated",
      "paymentUrl": "https://www.zarinpal.com/pg/StartPay/A000...",
      "authority": "A000..."
    }
  }
}
```

Rules:

- The server recalculates all totals; client-sent prices are ignored.
- Stock is reserved atomically. On failure return `409 OUT_OF_STOCK` with
  `meta.items: [{ slug, requested, available }]`.
- `paymentMethod: "cod"` returns a paid/pending order without `paymentUrl`.
- Guest orders require a phone; create/lookup a lightweight customer record or
  keep `userId: null` with contact info in the address snapshot.

### 6.2 List my orders

```http
GET /orders?page=1&limit=20&status=delivered
Authorization: Bearer <token>
```

```json
{
  "data": [
    {
      "id": "ord_01J8Z...",
      "code": "254884",
      "status": "delivered",
      "total": 13230000,
      "itemsCount": 3,
      "createdAt": "2026-12-10T12:30:00.000Z",
      "payment": { "method": "zarinpal", "status": "paid" }
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 4, "totalPages": 1, "hasNext": false }
}
```

Status filter: `pending|processing|shipped|delivered|cancelled|returned`.

### 6.3 Order detail

```http
GET /orders/{id}
```

```json
{
  "data": {
    "id": "ord_01J8Z...",
    "code": "254884",
    "status": "delivered",
    "items": [
      {
        "productId": "prd_1",
        "slug": "dog-food-solace-adult",
        "title": "غذای خشک سگ بالغ سولوئس ۱۲ کیلوگرمی",
        "image": "/images/products/dog-food-solace.png",
        "unitPrice": 2480000,
        "qty": 2,
        "lineTotal": 4960000
      }
    ],
    "subtotal": 13031000,
    "discount": 0,
    "shippingCost": 199000,
    "tax": 0,
    "total": 13230000,
    "couponCode": null,
    "shippingMethodId": "pishtaz",
    "address": {
      "recipient": "رمضان محمدگلی",
      "phone": "09123456789",
      "province": "تهران",
      "city": "تهران",
      "postalCode": "1234567890",
      "addressLine": "خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹"
    },
    "payment": { "method": "zarinpal", "status": "paid", "referenceId": "ZP-123", "paidAt": "2026-12-10T12:35:00.000Z" },
    "trackingCode": "IR-987654321",
    "note": null,
    "createdAt": "2026-12-10T12:30:00.000Z",
    "updatedAt": "2026-12-12T09:00:00.000Z"
  }
}
```

### 6.4 Cancel order

```http
POST /orders/{id}/cancel
```

```json
{ "reason": "changed my mind" }
```

Allowed only for `pending`/`processing`. Returns the updated order. Restocks
items. `409 CONFLICT` for shipped/delivered.

### 6.5 Initiate payment

```http
POST /payments/initiate
Idempotency-Key: ...
```

```json
{ "orderId": "ord_01J8Z...", "gateway": "zarinpal" }
```

```json
{
  "data": {
    "paymentId": "pay_1",
    "paymentUrl": "https://www.zarinpal.com/pg/StartPay/A000...",
    "authority": "A000..."
  }
}
```

### 6.6 Verify payment

The gateway redirects the browser to the frontend callback (for example
`/checkout/payment/callback?Authority=...&Status=OK`). The frontend then calls:

```http
POST /payments/verify
```

```json
{ "authority": "A000...", "orderId": "ord_01J8Z..." }
```

```json
{ "data": { "order": { "id": "ord_01J8Z...", "code": "254884", "status": "processing", "total": 7561000 }, "payment": { "status": "paid", "referenceId": "ZP-123" } } }
```

Errors: `422 PAYMENT_FAILED`, `409 CONFLICT` if already verified.

**Never** mark an order paid from the client callback alone; verify with the
gateway server-side.

### 6.7 Payment webhook (backend-to-backend)

```http
POST /webhooks/payment
X-Webhook-Signature: ...
```

The backend verifies the gateway signature, is idempotent by authority, updates
the payment/order, and returns `200`. Not called by the frontend.

---

## 7. Account (frontend-wired)

These endpoints match `src/features/account/account.types.ts` **exactly**, so the existing
`HttpAccountBackend` works after adding the envelope unwrap. They are the
priority for the first backend release.

> If the backend prefers canonical `Order`/`Address` shapes, add a mapping
> layer inside `HttpAccountBackend`; do not change the UI types silently.

### 7.1 Dashboard

```http
GET /account
Authorization: Bearer <token>
```

```json
{
  "data": {
    "user": {
      "id": "U-1001",
      "firstName": "رمضان",
      "lastName": "محمدگلی",
      "phone": "09367404731",
      "email": "ramazan@example.com",
      "nationalId": "0012345678",
      "birthDate": "1370/04/12",
      "gender": "male",
      "avatar": null
    },
    "stats": { "orders": 4, "favorites": 8, "addresses": 2 },
    "recentOrders": [
      {
        "id": "254884",
        "date": "۱۴۰۵/۱۲/۲۰",
        "time": "۱۴:۳۲",
        "status": "delivered",
        "total": 13230000,
        "payment": "زرین‌پال",
        "address": "تهران، خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
        "items": [
          { "productId": "P-1", "slug": "dog-food-solace-adult", "title": "غذای خشک سگ بالغ سولوئس ۱۲ کیلوگرمی", "image": "/images/products/dog-food-solace.png", "qty": 2, "price": 2480000 }
        ]
      }
    ],
    "favorites": [
      { "id": "FAV-1", "slug": "cat-wet-food-vitabif-tuna", "title": "کنسرو غذای گربه ویتابیف با طعم تن ماهی", "image": "/images/products/cat-jar-wanpy.png", "price": 1680000, "oldPrice": 2050000, "stock": 63 }
    ]
  }
}
```

`recentOrders`: latest 3. `favorites`: latest 8.

### 7.2 Current user

```http
GET /account/me
```

```json
{ "data": { "id": "U-1001", "firstName": "رمضان", "lastName": "محمدگلی", "phone": "09367404731", "email": "ramazan@example.com", "nationalId": "0012345678", "birthDate": "1370/04/12", "gender": "male", "avatar": null } }
```

### 7.3 Update profile

```http
PATCH /account/profile
```

```json
{
  "firstName": "رمضان",
  "lastName": "محمدگلی",
  "phone": "09367404731",
  "email": "ramazan@example.com",
  "nationalId": "0012345678",
  "birthDate": "1370/04/12",
  "gender": "male"
}
```

Returns the updated user. Changing `phone` should require a fresh OTP; until
then the backend may reject a phone change with
`422 VALIDATION_ERROR` / `fields.phone`.

### 7.4 Orders

```http
GET /account/orders
```

```json
{
  "data": [
    {
      "id": "254884",
      "date": "۱۴۰۵/۱۲/۲۰",
      "time": "۱۴:۳۲",
      "status": "delivered",
      "total": 13230000,
      "payment": "زرین‌پال",
      "address": "تهران، خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
      "items": [
        { "productId": "P-1", "slug": "dog-food-solace-adult", "title": "...", "image": "...", "qty": 2, "price": 2480000 }
      ]
    }
  ]
}
```

```http
GET /account/orders/{id}
```

Returns a single `AccountOrder`. `404 NOT_FOUND` if it does not belong to the
current user (do not leak existence).

### 7.5 Addresses

```http
GET /account/addresses
```

```json
{
  "data": [
    {
      "id": "ADDR-1",
      "title": "خانه",
      "recipient": "رمضان محمدگلی",
      "phone": "09367404731",
      "province": "تهران",
      "city": "تهران",
      "postalCode": "1234567890",
      "address": "خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
      "isDefault": true
    }
  ]
}
```

Create:

```http
POST /account/addresses
```

```json
{
  "title": "خانه",
  "recipient": "رمضان محمدگلی",
  "phone": "09367404731",
  "province": "تهران",
  "city": "تهران",
  "postalCode": "1234567890",
  "address": "خیابان ...",
  "isDefault": false
}
```

Returns `201` + the created address.

Update/delete/default:

| Method | Path | Body |
| --- | --- | --- |
| `PATCH` | `/account/addresses/{id}` | Same fields, all required |
| `DELETE` | `/account/addresses/{id}` | — (`204`) |
| `POST` | `/account/addresses/{id}/default` | — |

Rules: one default per user; deleting the default promotes another; max 10
addresses per user (`422 VALIDATION_ERROR`).

### 7.6 Favorites

```http
GET /account/favorites
```

```json
{
  "data": [
    { "id": "FAV-1", "slug": "cat-wet-food-vitabif-tuna", "title": "کنسرو غذای گربه ویتابیف با طعم تن ماهی", "image": "/images/products/cat-jar-wanpy.png", "price": 1680000, "oldPrice": 2050000, "stock": 63 }
  ]
}
```

Add/remove:

| Method | Path | Body |
| --- | --- | --- |
| `POST` | `/account/favorites` | `{ "slug": "..." }` |
| `DELETE` | `/account/favorites/{slug}` | — (`204`) |

Adding an existing favorite is idempotent (`200` with the favorite).

---

## 8. Admin

Admin routes require an admin session/role. Always enforce server-side.

### 8.1 Login

```http
POST /admin/auth/login
```

```json
{ "email": "admin@hedwig.com", "password": "••••••••" }
```

```json
{ "data": { "admin": { "id": "adm_1", "name": "مدیر هدویگ", "email": "admin@hedwig.com", "role": "owner" }, "expiresIn": 3600 } }
```

`POST /admin/auth/logout` → `204`.

### 8.2 Dashboard

```http
GET /admin/dashboard
```

```json
{
  "data": {
    "stats": { "orders": 128, "revenue": 482000000, "customers": 84, "products": 137, "pendingReviews": 5 },
    "recentOrders": [ /* AdminOrder projection */ ],
    "pendingReviews": [ /* AdminReview projection */ ],
    "topProducts": [ { "slug": "...", "title": "...", "sales": 42, "revenue": 138000000 } ]
  }
}
```

### 8.3 Products

```http
GET /admin/products?q=&status=active&category=&brand=&page=1&limit=20&sort=newest
```

```json
{
  "data": [
    {
      "id": "619300",
      "slug": "dog-food-solace-adult",
      "title": "غذای خشک سگ بالغ سولوئس",
      "category": "غذای سگ",
      "image": "/images/products/dog-food-solace.png",
      "price": 4850000,
      "discount": 17,
      "stock": 24,
      "status": "active",
      "sku": "HDW-1200",
      "sales": 126,
      "brand": "Soloes"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 137, "totalPages": 7, "hasNext": true }
}
```

This matches `AdminProduct`.

Create:

```http
POST /admin/products
```

```json
{
  "slug": "new-product",
  "title": "غذای خشک ...",
  "shortTitle": "غذای خشک ...",
  "category": "غذای گربه",
  "brand": "Royal Canin",
  "price": 3250000,
  "oldPrice": 4100000,
  "stock": 40,
  "status": "active",
  "sku": "HDW-1299",
  "description": "<p>...</p>",
  "shortDescription": "...",
  "images": ["/images/products/royal-canin-indoor-bag.png"],
  "features": [{ "label": "وزن", "value": "۲ کیلوگرم" }],
  "specs": [{ "label": "رده سنی", "value": "بالغ" }],
  "tags": ["گربه"]
}
```

`201` + `AdminProduct` (or full product).

Update/delete:

| Method | Path | Notes |
| --- | --- | --- |
| `PATCH` | `/admin/products/{id}` | Partial body, same fields |
| `DELETE` | `/admin/products/{id}` | Soft delete; `204` |
| `PATCH` | `/admin/products/{id}/status` | `{ "status": "active" }` |

Validation: unique `slug`/`sku`; `price >= 0`; `oldPrice >= price` or `0`;
`stock >= 0`; at least one image; category/brand must exist.

### 8.4 Orders

```http
GET /admin/orders?q=&status=pending&page=1&limit=20&from=2026-12-01&to=2026-12-31
```

Returns `AdminOrder[]`:

```json
{
  "data": [
    {
      "id": "254884",
      "customer": "رمضان محمدگلی",
      "phone": "09102253422",
      "email": "ramazan@example.com",
      "date": "۱۴۰۵/۱۲/۲۰",
      "time": "۱۴:۳۲",
      "total": 13230000,
      "status": "delivered",
      "payment": "زرین‌پال",
      "address": "تهران، خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
      "postalCode": "1234567890",
      "items": [{ "title": "...", "image": "...", "qty": 2, "price": 2480000 }],
      "note": ""
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 128, "totalPages": 7, "hasNext": true }
}
```

Detail: `GET /admin/orders/{id}` → one `AdminOrder` + `trackingCode`,
`paymentStatus`, `history` (optional).

Update:

```http
PATCH /admin/orders/{id}
```

```json
{ "status": "shipped", "trackingCode": "IR-987654321", "note": "ارسال با پست پیشتاز" }
```

Only allowed transitions:
`pending → processing|cancelled`, `processing → shipped|cancelled`,
`shipped → delivered|returned`, `delivered → returned`.
Invalid transition → `409 CONFLICT`.

### 8.5 Customers

```http
GET /admin/customers?q=&status=&page=1&limit=20
```

```json
{
  "data": [
    { "id": "U-1001", "name": "رمضان محمدگلی", "phone": "09102253422", "email": "ramazan@example.com", "orders": 4, "spent": 13230000, "joined": "۱۴۰۵/۰۱/۱۲", "status": "active" }
  ],
  "meta": { "page": 1, "limit": 20, "total": 84, "totalPages": 5, "hasNext": true }
}
```

`PATCH /admin/customers/{id}/status` → `{ "status": "blocked" }`.

Detail (`GET /admin/customers/{id}`) may include addresses and recent orders.

### 8.6 Reviews

```http
GET /admin/reviews?status=pending&page=1&limit=20
```

```json
{
  "data": [
    { "id": "rev_1", "author": "سارا محمدی", "product": "غذای خشک گربه رویال کینین", "productImage": "...", "date": "۱۴۰۵/۱۲/۲۰", "rating": 5, "body": "کیفیت عالی...", "status": "pending" }
  ],
  "meta": { "page": 1, "limit": 20, "total": 5, "totalPages": 1, "hasNext": false }
}
```

```http
PATCH /admin/reviews/{id}
```

```json
{ "status": "approved", "adminNote": "" }
```

Approving/rejecting updates the product rating summary.

### 8.7 Categories

```http
GET /admin/categories?q=
```

```json
{
  "data": [
    { "id": "cat_1", "title": "غذای گربه", "slug": "cat-food", "parent": "گربه", "products": 24, "status": "active" }
  ]
}
```

| Method | Path | Body |
| --- | --- | --- |
| `POST` | `/admin/categories` | `{ "title", "slug", "parent", "status" }` |
| `PATCH` | `/admin/categories/{id}` | Same fields |
| `DELETE` | `/admin/categories/{id}` | `204`; fails `409` if products exist |

### 8.8 Brands

```http
GET /admin/brands?q=
```

```json
{
  "data": [
    { "id": "brand_1", "title": "Royal Canin", "slug": "royal-canin", "products": 12, "status": "active", "logo": null }
  ]
}
```

CRUD mirrors categories: `POST /admin/brands`, `PATCH /admin/brands/{id}`,
`DELETE /admin/brands/{id}`.

### 8.9 Settings

```http
GET /admin/settings
```

```json
{
  "data": {
    "storeName": "هدویگ",
    "phone": "09102253422",
    "email": "hedwig@gmail.com",
    "instagram": "hedwig",
    "address": "تهران، خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
    "workingHours": "شنبه تا پنجشنبه ۹:۰۰ الی ۱۶:۰۰",
    "freeShippingThreshold": null,
    "taxRate": 0,
    "updatedAt": "2026-12-10T12:00:00.000Z"
  }
}
```

`PATCH /admin/settings` accepts any subset of the writable fields.

### 8.10 Uploads

```http
POST /uploads
Content-Type: multipart/form-data
```

Fields:

| Field | Type | Notes |
| --- | --- | --- |
| `file` | binary | Required |
| `scope` | string | `product`, `brand`, `avatar`, `banner` |

```json
{
  "data": {
    "id": "img_1",
    "url": "https://cdn.hedwig.com/products/royal-canin.webp",
    "width": 800,
    "height": 800,
    "mime": "image/webp",
    "size": 48213
  }
}
```

Limits: 5 MB, `image/jpeg|png|webp`; SVG only for trusted admin brand logos and
must be sanitized. Validate magic bytes, not just the extension.

If a presigned-upload flow is preferred, document it here before implementation.

---

## 9. Frontend integration map

| UI / module | Current file | Endpoint(s) |
| --- | --- | --- |
| Account service | `src/features/account/account.api.ts` | §7 all account endpoints |
| Account actions | `src/features/account/account.actions.ts` | profile/address/favorite mutations |
| Catalog reads | `src/features/catalog/catalog.api.ts` | `GET /products`, `GET /products/{slug}`, related |
| Product page | `src/app/product/[slug]/page.tsx` | `GET /products/{slug}` |
| Product reviews | `src/features/product/components/reviews-section.tsx` | `GET/POST /products/{slug}/reviews` |
| Home | `src/app/page.tsx` | `GET /home` (optional) or catalog endpoints |
| Header search | `src/shared/components/layout/search-form.tsx` | `GET /search/suggestions` (optional) |
| Newsletter | `src/shared/components/layout/newsletter-form.tsx` | `POST /newsletter` |
| Login UI | `src/features/auth/components/login-form.tsx` | `POST /auth/otp/request`, `/auth/otp/verify` (via NextAuth) |
| Auth session | `src/auth.ts`, `src/proxy.ts` | Auth.js JWT; backend verify/refresh/logout |
| Cart | `src/features/cart/cart.store.tsx` | local only; optional §4 |
| Checkout | `src/features/checkout/components/*` | `POST /checkout/quote`, `POST /coupons/validate` |
| Payment | `src/features/checkout/components/payment-view.tsx` | `POST /orders`, `/payments/*` |
| Admin data | `src/features/admin/admin.mock.ts` | §8 admin endpoints |
| Admin managers | `src/features/admin/components/*` | §8 mutations |
| Uploads | `src/features/admin/components/product-form.tsx` | `POST /uploads` |

### Adapter changes required when the backend lands

1. **Envelope unwrap** is implemented in `src/shared/api/http.ts`
   (`apiRequest`) and used by `HttpAccountBackend`:

```ts
const body = await response.json();
return (body?.data ?? body) as T;
```

2. **Error mapping**: parse `{ error: { code, message, fields } }` into a typed
   `ApiError`; Server Actions convert it to Persian user messages.
3. **Auth cookie**: the current adapter forwards `hedwig_access_token` as
   `Authorization: Bearer`. With NextAuth, prefer storing the backend access
   token in the encrypted Auth.js JWT and reading it server-side (see
   `auth-flow.md` §7.5); do not expose tokens in the session.
4. **401 handling**: account layout should redirect to `/login?next=/account`
   instead of rendering mock data.
5. **Date/money**: keep UI formatting at the edge; never format inside the
   adapter unless the UI type requires it.

---

## 10. Backend implementation order

1. **Auth + account** — unblocks the existing profile pages and the session
   cookie. Implement §2 and §7 first.
2. **Catalog read** — categories, products list/detail, reviews list. Cache and
   ETag.
3. **Checkout + orders + payments** — quote, order creation with stock
   reservation, payment initiation/verification, webhook.
4. **Admin** — auth, dashboard, products/orders/customers/reviews/categories/
   brands/settings.
5. **Reviews write, favorites, newsletter, uploads**.
6. **Search suggestions, server cart, home aggregation** (optional).

### Acceptance checks per domain

| Domain | Must pass |
| --- | --- |
| Auth | OTP request/verify, wrong/expired code, rate limit, refresh rotation, logout clears cookies |
| Account | Dashboard, profile update, address CRUD/default, favorites add/remove, order detail ownership |
| Catalog | Pagination, filters, sort, 404, ETag/304, cache headers |
| Checkout | Totals match server, coupon rules, stock warnings, idempotent order creation |
| Payments | Failed payment leaves order pending, verify is server-side, webhook idempotent |
| Admin | Role check on every route, valid status transitions, unique slug/SKU, soft delete |

---

## 11. Open questions to settle before implementation

1. **Guest checkout:** allowed? If yes, how are guest orders claimed after
   login (phone match)?
2. **Stock reservation:** reserve at order creation or at payment success? For
   how long?
3. **Tax:** is `tax` always 0, or is there VAT?
4. **Free shipping:** threshold-based? city-based?
5. **Coupons:** stacking allowed? per-user limits? first-order only?
6. **Returns/refunds:** who initiates, and what statuses are exposed?
7. **SMS provider:** Kavenegar/SMS.ir? Template IDs for OTP and order updates.
8. **Payment gateway:** Zarinpal only, or multiple? Callback URL per environment.
9. **Admin auth:** email/password, OTP, or SSO? 2FA required?
10. **Image storage:** local uploads, S3, or CDN? Who sanitizes SVGs?
11. **Currency:** confirm Toman everywhere; JSON-LD currently emits IRR (`price * 10`).
12. **Deletion policy:** soft delete retention and PII erasure requests.

Answer these in this file before coding the corresponding domain.
