# SEO

**Owns:** metadata, canonicals, robots/sitemap, structured data, OG images and
Persian-specific SEO rules.

Hedwig is a Persian (`fa-IR`), right-to-left storefront. Public catalog pages
must be indexable and fast. Everything personal or transactional must not be
indexed.

## 1. Index or noindex

| Route group | Indexed | Sitemap | `robots.ts` disallow |
| --- | --- | --- | --- |
| `/`, `/products`, `/product/[slug]`, `/info/[slug]` | Yes | Yes | No |
| `/cart`, `/checkout`, `/checkout/payment` | No | No | Yes |
| `/login` | No | No | Yes |
| `/account/*` | No | No | Yes |
| `/admin/*` | No | No | Yes |
| Not-found page | No | No | n/a |

Private routes must have **both** `robots: { index: false, follow: false }` in
their metadata **and** a disallow rule in `src/app/robots.ts`. When you add a
private route, update both.

## 2. Metadata

- Root defaults live in `src/app/layout.tsx`: `metadataBase`, title template
  `%s | هدویگ`, keywords, Open Graph (`locale: fa_IR`), Twitter, robots, and the
  `viewport` export (theme color).
- Site constants (`SITE_URL`, `SITE_NAME`, `SITE_TITLE`, `SITE_DESCRIPTION`) are in
  `src/shared/lib/seo.ts`. Use them. Do not hardcode the domain elsewhere.
- Dynamic pages export `generateMetadata`. A product that is not found must return
  `robots: noindex` along with the not-found response.
- Every public page sets `alternates.canonical` to its own clean path. Filter and
  search query strings must not become separate canonical URLs.
- Titles are short and unique. Descriptions are unique per page and written in
  natural Persian. Do not duplicate the site description on every page.
- One `<h1>` per page, hierarchical headings, meaningful `alt` text.

Reference: `01-app/01-getting-started/14-metadata-and-og-images.md` and
`03-api-reference/04-functions/generate-metadata.md`.

## 3. Structured data (JSON-LD)

| Type | Where | Helper |
| --- | --- | --- |
| `Organization`, `WebSite` + `SearchAction` | Root layout | `organizationJsonLd`, `websiteJsonLd` in `shared/lib/seo.ts` |
| `BreadcrumbList` | Product and info pages | `breadcrumbJsonLd(items)` |
| `Product` + `Offer` + `AggregateRating` | Product detail | `productJsonLd` in `features/catalog/catalog.seo.ts` |
| `ItemList` | Product listing | `itemListJsonLd` in `catalog.seo.ts` |

Rules:

- Serialize with `jsonLdScript(data)`. It escapes `<` so content cannot close the
  script tag. Never build the JSON string by hand.
- Output it in a `<script type="application/ld+json">` with
  `dangerouslySetInnerHTML`. This needs a `biome-ignore` comment today (see
  [`known-gaps.md`](./known-gaps.md)).
- Structured data must match what is visible on the page: same price, same stock
  state, same rating. Prices are integer Toman, so set `priceCurrency` accordingly
  and keep it consistent with the visible price.
- Reference: `01-app/02-guides/json-ld.md`.

## 4. Sitemap and robots

- `src/app/sitemap.ts` lists the home page, `/products`, the six info pages and
  every product. When you add a public route, add it here.
- `lastModified` is currently `new Date()` for every entry, which tells crawlers
  everything changed on every request. Use real update dates once the backend
  provides them.
- `src/app/robots.ts` allows `/`, disallows the private routes, and points to the
  sitemap.
- `src/app/manifest.ts` provides the web app manifest.

## 5. Open Graph and social images

- Current default image is `/images/banners/hero.png` (2880x600). That is not the
  1.91:1 ratio social platforms expect, so previews will be cropped.
- Product pages should use the product image and `og:type` `product` where
  supported. Today they use `website`.
- Preferred fix: Next.js file-based `opengraph-image` (see
  `14-metadata-and-og-images.md`). This is listed in
  [`known-gaps.md`](./known-gaps.md).

## 6. Persian and RTL specifics

- `<html lang="fa" dir="rtl">` is set in the root layout. Keep it.
- Open Graph locale is `fa_IR`; structured data uses `inLanguage: "fa-IR"`.
- The site is single-language. There are no `hreflang` alternates. If a second
  language is added, follow `01-app/02-guides/internationalization.md` and add
  `alternates.languages`.
- Prices and numbers displayed in Persian digits go through
  `src/shared/lib/format.ts`. Structured data and URLs use Latin digits.
- Slugs are Latin and kebab-case. Do not put Persian text in URLs.

## 7. Performance signals that affect SEO

- Hero image uses `priority`. Other images are lazy.
- Fonts are local WOFF2 with `display: swap` (see [`ui-and-styling.md`](./ui-and-styling.md)).
- Content, headings, product grid and JSON-LD must be in the server-rendered
  HTML. Do not render them only on the client.
- Filters on `/products` run client-side after a full server render, so crawlers
  see all products.

## 8. New public page checklist

- [ ] Server-rendered content, one `<h1>`.
- [ ] `metadata` or `generateMetadata` with unique title, description, canonical.
- [ ] Open Graph and Twitter data (image with the right ratio).
- [ ] JSON-LD that matches visible content.
- [ ] Added to `sitemap.ts`. Not in `robots.ts` disallow.
- [ ] Internal links use `<Link>` and descriptive Persian anchor text.
- [ ] Images use `next/image` with `alt` and `sizes`.
- [ ] Cache strategy chosen per [`rendering.md`](./rendering.md).

## 9. New private page checklist

- [ ] `robots: { index: false, follow: false }` in metadata.
- [ ] Disallow rule in `robots.ts`. Not in the sitemap.
- [ ] Dynamic rendering (`connection()` or cookies), not cached.
- [ ] Protected in `src/proxy.ts` (account) or a server-side guard (admin).
