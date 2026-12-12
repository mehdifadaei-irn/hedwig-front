# هدویگ — فروشگاه آنلاین پت شاپ

پیاده‌سازی صفحات اصلی فروشگاه حیوانات خانگی **هدویگ** با Next.js ۱۶ (App Router)،
React ۱۹، Tailwind CSS ۴ و داده‌های محلی. طراحی از فایل Figma پروژه الگو گرفته شده
است و تمام صفحات به‌صورت راست‌به‌چپ (RTL) و با فونت وزیرمتن اجرا شده‌اند.

## اجرا

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # ساخت نسخه production
pnpm start    # اجرای نسخه build شده
pnpm lint     # بررسی کد با Biome
```

## مستندات پروژه

مستندات کامل برای توسعه، اتصال بک‌اند و کار با AI در پوشه [`docs/`](./docs) قرار دارد:

| فایل | محتوا |
| --- | --- |
| [`docs/architecture.md`](./docs/architecture.md) | ساختار feature-based، سبک کدنویسی، قواعد import و نقشه مهاجرت |
| [`docs/data-model.md`](./docs/data-model.md) | موجودیت‌ها، فیلدها، enumها، محدودیت‌ها و روابط |
| [`docs/api-contract.md`](./docs/api-contract.md) | قرارداد API، درخواست/پاسخ، خطاها، احراز هویت و نقشه اتصال فرانت |
| [`docs/auth-flow.md`](./docs/auth-flow.md) | جریان ورود/ثبت‌نام، NextAuth، OTP نمایشی و راهنمای اتصال به بک‌اند |
| [`docs/ai-agent-guide.md`](./docs/ai-agent-guide.md) | راهنمای عملیاتی agentهای AI، دستور پخت‌ها و چک‌لیست |
| [`AGENTS.md`](./AGENTS.md) | قواعد کوتاه و اجباری برای agentها |

## صفحات

| مسیر | صفحه | روش رندر |
| --- | --- | --- |
| `/` | صفحه اصلی | Static + ISR (۱ ساعت) |
| `/products` | لیست محصولات | Static + ISR (۱ ساعت) |
| `/product/[slug]` | جزئیات محصول | SSG با `generateStaticParams` + ISR (۱ روز) |
| `/cart` | سبد خرید | Static shell + Client (localStorage) |
| `/checkout` | آدرس و ارسال | Static shell + Client form |
| `/checkout/payment` | پرداخت | Static shell + Client form |
| `/login` | ورود / ثبت نام | Client + noindex |
| `/account/addresses` | آدرس‌ها | Static + noindex |
| `/info/[slug]` | درباره، تماس، سوالات متداول، قوانین، حریم خصوصی، اپلیکیشن | SSG |

## انتخاب روش رندر (SSG / SSR / CSR)

- **Home / Products:** محتوای فروشگاه با `use cache` و `cacheLife` کش می‌شود و در
  build به‌صورت HTML استاتیک تولید می‌شود؛ بنابراین LCP و TTFB بسیار پایین است.
  تغییرات کاتالوگ با `cacheTag("catalog")` و revalidate ساعتی به‌روز می‌شود.
- **Product detail:** تمام اسلاگ‌ها با `generateStaticParams` از قبل ساخته می‌شوند
  (SSG) و با `cacheLife("days")` به‌روزرسانی دوره‌ای دارند. داده محصول، Breadcrumb و
  JSON-LD در همان HTML اولیه قرار می‌گیرد.
- **Cart / Checkout / Payment:** این بخش‌ها وابسته به وضعیت کاربر هستند؛ پوسته صفحه
  استاتیک است و تعاملات با Client Components و `localStorage` انجام می‌شود. این
  صفحات `noindex` هستند و در sitemap قرار نمی‌گیرند.
- **Products filters:** ابتدا همه محصولات از سرور رندر می‌شوند (برای SEO) و سپس
  فیلتر/مرتب‌سازی به‌صورت Client-side و بدون درخواست شبکه انجام می‌شود. وضعیت فیلترها
  با `history.replaceState` در URL نگه داشته می‌شود.

## پنل مدیریت

بخش مدیریت در مسیر `/admin` و در پوشه `src/app/admin` قرار دارد و از پوسته
عمومی سایت جدا است (بدون هدر/فوتر فروشگاه) و با لایه اختصاصی خودش نمایش داده
می‌شود.

| مسیر | صفحه |
| --- | --- |
| `/admin` | داشبورد، آمار، سفارش‌های جدید و نظرات |
| `/admin/products` | مدیریت محصولات، جستجو و فیلتر |
| `/admin/products/new` | افزودن محصول با تصاویر، مشخصات و انتشار |
| `/admin/products/[id]/edit` | ویرایش محصول |
| `/admin/orders` | مدیریت سفارش‌ها و فیلتر وضعیت |
| `/admin/orders/[id]` | جزئیات سفارش، تایم‌لاین وضعیت و اقلام |
| `/admin/categories` | مدیریت دسته‌بندی‌ها |
| `/admin/brands` | مدیریت برندها |
| `/admin/customers` | فهرست مشتریان |
| `/admin/reviews` | تأیید/رد نظرات |
| `/admin/settings` | تنظیمات فروشگاه |

داده‌های این بخش در `src/features/admin/admin.mock.ts` به‌صورت mock نگهداری می‌شوند و
فرم‌ها/جدول‌ها در سمت کلاینت تعامل دارند. تمام مسیرهای `/admin` با
`robots: noindex` و قاعده `robots.ts` از ایندکس خارج شده‌اند. این پنل در نسخه
فعلی احراز هویت واقعی ندارد و برای اتصال به بک‌اند باید لایه auth و Server
Actions اضافه شود.

## پروفایل کاربر

بخش پروفایل در مسیر `/account` قرار دارد و از هدر/فوتر عمومی سایت استفاده
می‌کند (مثل طراحی). صفحه‌ها `noindex` هستند و از سرویس حساب کاربری داده
می‌گیرند.

| مسیر | صفحه |
| --- | --- |
| `/account` | خلاصه پروفایل، آمار، سفارش‌های اخیر و علاقه‌مندی‌ها |
| `/account/orders` | لیست سفارش‌ها با فیلتر وضعیت |
| `/account/orders/[id]` | جزئیات سفارش، تایم‌لاین و اقلام |
| `/account/favorites` | لیست‌های من / علاقه‌مندی‌ها |
| `/account/addresses` | مدیریت و افزودن آدرس |
| `/account/profile` | ویرایش اطلاعات حساب |

### آماده برای بک‌اند

- `src/features/account/account.types.ts` — قراردادهای تایپ‌شده
- `src/features/account/account.api.ts` — آداپتور `accountService` با دو پیاده‌سازی:
  - `MockAccountBackend` برای توسعه فعلی
  - `HttpAccountBackend` برای اتصال به سرویس واقعی
- با تنظیم `HEDWIG_API_URL` در محیط سرور، همه صفحات و اکشن‌ها به‌صورت خودکار
  به بک‌اند متصل می‌شوند؛ در غیر این صورت داده‌های mock استفاده می‌شود.
- احراز هویت با کوکی httpOnly `hedwig_access_token` انجام می‌شود و در هدر
  `Authorization: Bearer ...` به بک‌اند ارسال می‌شود.
- `src/app/account/actions.ts` — Server Actions آماده برای:
  `updateProfile`, `addAddress`, `updateAddress`, `deleteAddress`,
  `setDefaultAddress`, `removeFavorite`

قرارداد پیشنهادی API:

```text
GET    /account
GET    /account/me
GET    /account/orders
GET    /account/orders/:id
GET    /account/addresses
GET    /account/favorites
PATCH  /account/profile
POST   /account/addresses
PATCH  /account/addresses/:id
DELETE /account/addresses/:id
POST   /account/addresses/:id/default
DELETE /account/favorites/:slug
```

## ورود و ثبت نام

احراز هویت با **NextAuth (Auth.js v5)** و یک فراهم‌کننده Credentials نمایشی
پیاده‌سازی شده است:

- ورود و ثبت‌نام با شماره موبایل و کد تأیید ۶ رقمی
- ثبت‌نام شامل مرحله نام، نام خانوادگی، ایمیل اختیاری و پذیرش قوانین
- محافظت از مسیرهای `/account/*` با `src/proxy.ts` و حفظ مسیر بازگشت (`?next=`)
- خروج از حساب از طریق منوی پروفایل
- کد نمایشی: `123456` — شماره نمایشی: `09367404731`

جزئیات کامل، محدودیت‌های نسخه mock و نقشه اتصال به بک‌اند در
[`docs/auth-flow.md`](./docs/auth-flow.md) آمده است.

## عملکرد

- **Cache Components / PPR** فعال است (`next.config.ts` → `cacheComponents: true`).
- تصاویر با `next/image`، فرمت‌های AVIF/WebP، `sizes` مناسب و lazy loading؛ تصویر
  Hero با `priority` و preload.
- فونت وزیرمتن فقط در ۴ وزن لازم و به فرمت **WOFF2** (حدود ۵۰KB هر وزن) با
  `next/font/local` و `display: swap`.
- بدون کتابخانه UI سنگین؛ آیکون‌ها SVG سبک و بدون وابستگی اضافه.
- بارگذاری فقط بخش‌های تعاملی به‌صورت Client Component؛ Header، Footer، گرید
  محصولات، توضیحات و محتوای SEO داخل RSC/HTML اولیه هستند.
- تصاویر و آیکون‌های طراحی در `public/` ذخیره شده‌اند تا هیچ درخواستی به Figma در
  زمان اجرا وجود نداشته باشد.

## سئو

- Metadata کامل (title template، description، canonical، Open Graph، Twitter).
- `sitemap.ts` برای صفحات استاتیک و همه محصولات.
- `robots.ts` با مسدودکردن مسیرهای سبد خرید، پرداخت، ورود، حساب کاربری و پنل مدیریت.
- JSON-LD: `Organization`, `WebSite` + `SearchAction`, `BreadcrumbList`,
  `ItemList` و `Product` + `Offer` + `AggregateRating`.
- ساختار معنایی HTML، `lang="fa"`، `dir="rtl"`، Breadcrumb و لینک‌های داخلی.
- Manifest و آیکون SVG برای نصب روی موبایل.

## ساختار

معماری پروژه **feature-based** است. مسیرهای `src/app` فقط route/metadata هستند و
منطق دامنه در `src/features` و کدهای مشترک در `src/shared` قرار دارد.

```
src/
  app/                    # مسیرها، metadata، sitemap، robots، manifest
  features/
    account/              # پروفایل، سفارش‌ها، علاقه‌مندی‌ها، آدرس‌ها
    admin/                # داشبورد و مدیریت فروشگاه
    auth/                 # ورود/ثبت‌نام + NextAuth
    cart/                 # Cart Provider/Hook/Components
    catalog/              # محصولات، دسته‌بندی، فیلتر، SEO
    checkout/             # آدرس/ارسال و پرداخت
    home/                 # Hero، دسته‌بندی‌ها، پیشنهاد ویژه، بنرها
    product/              # کارت، گالری، تب‌ها، نظرات، خرید
  shared/
    api/                  # ApiError + HTTP client
    components/ui/        # دکمه، قیمت، ستاره، آیکون‌ها
    components/layout/    # Header، Footer، Search، Breadcrumb
    hooks/                # هوک‌های عمومی
    lib/                  # format، pricing، seo
    types/                # type augmentation (NextAuth)
  auth.ts                 # تنظیمات NextAuth
  proxy.ts                # محافظت از /account/*
```

هر feature یک `index.ts` (سطح عمومی server-safe) و در صورت نیاز `client.ts`
(`"use client"`) دارد. نقشه کامل featureها و قواعد import در
[`docs/features.md`](./docs/features.md) آمده است.

## Exact Figma assets (optional)

Most assets are already in `public/` (logo, hero, brand strip, product packshots,
category illustrations). The three promo banners and the pink delivery banner are
currently CSS recreations based on the design screenshot, because the Figma MCP
account used during implementation was limited to the Starter plan.

If you have a Figma personal access token, you can fetch the exact node exports:

```bash
printf '%s' 'figd_...' > ~/.figma-token
chmod 600 ~/.figma-token
node scripts/fetch-figma-assets.mjs
```

The script downloads into `public/images/banners/` and
`public/images/products/dental-treat.png`; then the corresponding components can
use those files directly.

## نکته درباره داده‌ها

این پروژه یک پیاده‌سازی Front-end است و بک‌اند واقعی ندارد. سبد خرید در اولین
بازدید با چند کالای نمونه پر می‌شود تا صفحات سبد خرید، آدرس و پرداخت قابل بررسی
باشند. کد تخفیف نمایشی `HEDWIG10` (۱۰٪) و `HEDWIG20` (۲۰٪) است و کد تأیید ورود
نمایشی `123456` است. برای اتصال به بک‌اند واقعی، `src/features/catalog/catalog.api.ts` و
Server Actions مربوط به سفارش را جایگزین کنید. پیش از انتشار، دامنه production را
در `src/shared/lib/seo.ts` (`SITE_URL`) تنظیم کنید.
