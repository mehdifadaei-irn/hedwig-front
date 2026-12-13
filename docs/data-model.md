# Data Model

**Owns:** entities, fields, enums and invariants.

Canonical domain model for the Hedwig backend and frontend. The API contract
(`api-contract.md`) uses these types. Field names are **camelCase** in JSON.

## Global rules

| Rule | Value |
| --- | --- |
| IDs | Opaque strings (`"usr_01H..."`, `"prd_123"`, or numeric strings). Never expose auto-increment integers as the only identifier. |
| Money | Integer **Toman** (`2490000`), never floats, never strings. 1 Toman = 10 Rial. |
| Dates | ISO 8601 UTC strings (`"2026-12-10T12:30:00.000Z"`). The UI formats to Jalali. |
| Phone | Normalized Iranian mobile: `09` + 9 digits (`09123456789`). |
| Postal code | 10 digits, stored as a string. |
| National ID | 10 digits, stored as a string. |
| Locale | Persian copy is returned already localized where it is content; enums stay English. |
| Nullability | Optional values are `null` in responses, not omitted, unless documented otherwise. |
| Soft delete | Products/orders/users are never hard-deleted from the API surface; use `status`/`deletedAt` internally. |

### Status enums

| Enum | Values |
| --- | --- |
| `OrderStatus` | `pending`, `processing`, `shipped`, `delivered`, `cancelled`, `returned` |
| `PaymentStatus` | `initiated`, `paid`, `failed`, `cancelled`, `refunded` |
| `ProductStatus` | `active`, `draft`, `out` |
| `ReviewStatus` | `pending`, `approved`, `rejected` |
| `UserStatus` | `active`, `blocked` |
| `Gender` | `female`, `male`, `unspecified` |
| `CouponType` | `percent`, `fixed` |
| `AdminRole` | `owner`, `admin`, `support` |

Persian labels are presentation data and live in the frontend
(`accountOrderStatusMeta`, `orderStatusMeta`, etc.), not in the API.

## Entities

### User

```ts
type User = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;              // unique, 09xxxxxxxxx
  email: string | null;       // unique when present
  nationalId: string | null;  // 10 digits
  birthDate: string | null;   // ISO date, e.g. "1991-07-03"
  gender: Gender;
  avatarUrl: string | null;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
};
```

Notes:

- The current mock (`AccountUser`) stores `birthDate` as a Jalali string and
  `email`/`nationalId` as required strings. The backend should return canonical
  ISO/nullable values; the adapter formats them for the UI.
- Phone cannot be changed via the profile form without OTP verification.

### Address

```ts
type Address = {
  id: string;
  userId: string;
  title: string;              // "خانه", "محل کار"
  recipient: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  addressLine: string;        // full street address
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};
```

Invariants:

- A user has at most one `isDefault: true` address.
- Deleting the default address promotes the oldest remaining address.
- The current frontend field is named `address`; the API uses `addressLine`.
  The adapter maps between them.

### Category

```ts
type Category = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  imageAlt: string;
  parentId: string | null;
  status: "active" | "hidden";
  position: number;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
};
```

The public catalog currently uses six category IDs: `dog`, `cat`, `bird`,
`fish`, `small-pet`, `care`. If categories become fully dynamic, keep these
slugs stable for SEO and existing links.

### Brand

```ts
type Brand = {
  id: string;
  slug: string;
  title: string;
  logoUrl: string | null;
  status: "active" | "hidden";
  position: number;
  productCount?: number;
};
```

### Product

```ts
type ProductImage = {
  id: string;
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  position: number;
};

type ProductSpec = { label: string; value: string };

type Product = {
  id: string;
  slug: string;               // unique, URL-safe, stable
  sku: string;                // unique; current mock format HDW-1200
  title: string;
  shortTitle: string;
  brand: { id: string; slug: string; title: string };
  category: { id: string; slug: string; title: string };
  categoryLabel: string;      // denormalized Persian label used by cards
  price: number;              // current selling price, Toman
  oldPrice: number;           // 0 or price; used for discount display
  discountPercent: number;    // server-computed, 0..100
  stock: number;              // 0..n
  status: ProductStatus;
  badge: "special" | "new" | "bestseller" | null;
  special: boolean;
  bestseller: boolean;
  rating: number;             // 0..5, one decimal
  reviewCount: number;
  shortDescription: string;
  description: string;        // HTML or safe markdown; sanitize server-side
  features: ProductSpec[];
  specs: ProductSpec[];
  tags: string[];
  images: ProductImage[];     // first image is the card image
  createdAt: string;
  updatedAt: string;
};
```

Card/list projection (`ProductCard`) used by grids:

```ts
type ProductCard = Pick<
  Product,
  | "slug" | "title" | "shortTitle" | "brand" | "category" | "categoryLabel"
  | "price" | "oldPrice" | "images" | "badge" | "rating" | "reviewCount"
  | "stock" | "tags"
>;
```

The catalog sends one image per card to keep payloads small.

### Review

```ts
type Review = {
  id: string;
  productId: string;
  userId: string | null;
  authorName: string;         // display name, may be "کاربر هدویگ"
  rating: number;             // integer 1..5
  body: string;
  status: ReviewStatus;
  likes: number;
  dislikes: number;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
};
```

Only `approved` reviews are public. `pending` reviews belong to their author or
admins. The public rating summary is `{ average, count, distribution }`.

### Favorite

```ts
type Favorite = {
  id: string;
  userId: string;
  product: ProductCard;
  createdAt: string;
};
```

Uniqueness: `(userId, productId)`.

### Cart

The current cart is client-side (`localStorage`, key `hedwig:cart:v1`) and
survives without login. A server cart is optional but recommended for
cross-device continuity.

```ts
type CartLine = { productId: string; slug: string; qty: number };

type Cart = {
  id: string | null;          // null for anonymous local cart
  userId: string | null;
  lines: CartLine[];
  updatedAt: string;
};
```

Rules:

- Quantity is an integer `1..99` and never exceeds current stock.
- Prices are always recalculated on the server at quote/order time.
- Merging a guest cart: sum quantities, cap at stock, keep the newer price.

### Coupon

```ts
type Coupon = {
  id: string;
  code: string;               // uppercase, unique
  type: CouponType;
  value: number;              // percent (1..100) or Toman
  minSubtotal: number;
  maxDiscount: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  perUserLimit: number | null;
  usedCount: number;
  active: boolean;
};
```

### ShippingMethod

```ts
type ShippingMethod = {
  id: string;                 // "pishtaz" | "tipax" | future ids
  title: string;
  description: string;
  price: number;              // Toman
  estimatedDays: { min: number; max: number };
  active: boolean;
};
```

Current fixed data lives in `src/features/checkout/checkout.constants.ts`: Pishtaz `199000`, Tipax
`259000`. The backend can own these later; until then the frontend constants
are the fallback.

### Order

```ts
type OrderItem = {
  id: string;
  productId: string;
  slug: string;
  title: string;
  imageUrl: string;
  unitPrice: number;          // price at purchase time
  qty: number;
  lineTotal: number;
};

type Order = {
  id: string;                 // internal id
  code: string;               // public order number, e.g. "254884"
  userId: string | null;      // null for guest checkout
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;                // 0 until tax rules exist
  total: number;
  couponCode: string | null;
  shippingMethodId: string;
  addressSnapshot: {
    recipient: string;
    phone: string;
    province: string;
    city: string;
    postalCode: string;
    addressLine: string;
  };
  payment: {
    method: "zarinpal" | "card" | "cod";
    status: PaymentStatus;
    gateway: string | null;
    referenceId: string | null;
    paidAt: string | null;
  };
  note: string | null;
  trackingCode: string | null;
  createdAt: string;
  updatedAt: string;
};
```

Invariants:

- `total = subtotal - discount + shippingCost + tax`.
- Order items are immutable snapshots; later product edits must not change them.
- Allowed transitions:
  `pending → processing | cancelled`,
  `processing → shipped | cancelled`,
  `shipped → delivered | returned`,
  `delivered → returned`.
- `cancelled`, `delivered`, and `returned` are terminal except for refund
  bookkeeping.

The current UI type (`AccountOrder`) has `date`/`time` as Persian strings,
`payment` as a label, and `address` as one string. The backend returns canonical
fields; the adapter derives `date`, `time`, `paymentLabel`, and `address` for the
existing components.

### Payment

```ts
type Payment = {
  id: string;
  orderId: string;
  gateway: "zarinpal" | "card" | "cod";
  amount: number;
  status: PaymentStatus;
  authority: string | null;   // gateway authority/token
  referenceId: string | null; // gateway reference after success
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
};
```

### NewsletterSubscriber

```ts
type NewsletterSubscriber = {
  id: string;
  phone: string;
  source: "footer" | "checkout" | "campaign";
  status: "active" | "unsubscribed";
  createdAt: string;
};
```

### AdminUser

```ts
type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: UserStatus;
  lastLoginAt: string | null;
};
```

Admins are separate from customers. Never reuse the customer session cookie for
admin routes without a role check.

### StoreSettings

```ts
type StoreSettings = {
  storeName: string;
  phone: string;
  email: string;
  instagram: string;
  address: string;
  workingHours: string;
  freeShippingThreshold: number | null;
  taxRate: number;            // 0 by default
  updatedAt: string;
};
```

### AuthChallenge / Session (internal)

```ts
type OtpChallenge = {
  id: string;
  phone: string;
  purpose: "login" | "register";
  codeHash: string;           // never store plain codes
  expiresAt: string;
  attempts: number;
  consumedAt: string | null;
};

type Session = {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent: string | null;
  ip: string | null;
  expiresAt: string;
  revokedAt: string | null;
};
```

## Relationships

```text
User 1─* Address
User 1─* Favorite *─1 Product
User 1─* Order 1─* OrderItem *─1 Product
User 1─* Review *─1 Product
Category 1─* Product *─1 Brand
Order 1─1 Payment (latest active payment; history optional)
Cart 1─* CartLine *─1 Product
```

## Suggested database indexes

| Table | Index |
| --- | --- |
| users | unique `phone`; unique `email` (partial, non-null) |
| products | unique `slug`, unique `sku`; `(categoryId, status)`, `(brandId, status)`, `(price)`, full-text `title` |
| product_images | `(productId, position)` |
| reviews | `(productId, status, createdAt)`; `(userId, productId)` |
| favorites | unique `(userId, productId)` |
| addresses | `(userId, isDefault)` |
| orders | unique `code`; `(userId, createdAt)`, `(status, createdAt)` |
| order_items | `(orderId)`; `(productId)` |
| coupons | unique `code` |
| otp_challenges | `(phone, purpose, expiresAt)` |
| sessions | `(userId, revokedAt)`; unique `refreshTokenHash` |

## Current mock → canonical mapping

| Current file/type | Canonical target |
| --- | --- |
| `src/features/catalog/catalog.types.ts` `Product` | `Product` (add `id`, `sku`, brand/category objects, image objects) |
| `src/features/catalog/catalog.types.ts` `CatalogProduct` | `ProductCard` |
| `src/features/catalog/catalog.types.ts` `Category` | `Category` |
| `src/features/account/account.types.ts` `AccountUser` | `User` (+ UI aliases) |
| `src/features/account/account.types.ts` `AccountAddress` | `Address` (`address` → `addressLine`) |
| `src/features/account/account.types.ts` `AccountOrder` | `Order` (derive UI date/time/payment labels) |
| `src/features/account/account.types.ts` `AccountFavorite` | `Favorite.product` + `id` |
| `src/features/admin/admin.types.ts` `AdminProduct` | `Product` projection for admin |
| `src/features/admin/admin.types.ts` `AdminOrder` | `Order` projection for admin |
| `src/features/admin/admin.types.ts` `AdminCustomer` | `User` + aggregate stats |
| `src/features/admin/admin.types.ts` `AdminReview` | `Review` + product summary |
| `src/features/admin/admin.types.ts` `AdminCategory` | `Category` |
| `src/features/admin/admin.types.ts` `AdminBrand` | `Brand` |
| `src/features/checkout/checkout.types.ts` `Address` | `Address` input / `addressSnapshot` |
| `src/features/checkout/checkout.types.ts` `ShippingMethod` | `ShippingMethod` |
| `src/features/cart/cart.types.ts` `CartLine` | `CartLine` |

## Money and rounding

- All monetary values are integers in Toman.
- Percent discounts: `Math.round(subtotal * value / 100)`, then cap by
  `maxDiscount`.
- Never compute the final total on the client for a real order; always use the
  server quote.
- Display formatting stays in `src/shared/lib/format.ts` (`formatPrice`, `formatToman`).

## Dates and localization

- API stores/sends UTC ISO strings.
- The UI formats with `Intl.DateTimeFormat("fa-IR", { calendar: "persian" })`
  or a shared `formatJalaliDate` helper once added.
- Do not send pre-formatted Jalali strings as the only date value; they cannot be
  sorted or localized reliably.
