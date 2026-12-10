import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductRail } from "@/components/product/product-rail";
import { ProductTabs } from "@/components/product/product-tabs";
import { PurchaseBox } from "@/components/product/purchase-box";
import { ServiceStrip } from "@/components/product/service-strip";
import { TrackRecentlyViewed } from "@/components/product/track-recently-viewed";
import { ChevronLeftIcon } from "@/components/ui/icons";
import { StarRating } from "@/components/ui/star-rating";
import { products, toCatalogProducts } from "@/lib/catalog";
import { getCatalog, getProduct, getRelatedProducts } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { breadcrumbJsonLd, jsonLdScript, productJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata(
  props: PageProps<"/product/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "محصول پیدا نشد",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: product.shortTitle,
    description: product.shortDescription,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.title,
      description: product.shortDescription,
      url: `/product/${product.slug}`,
      images: [
        {
          url: product.images[0].src,
          alt: product.images[0].alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description: product.shortDescription,
      images: [product.images[0].src],
    },
  };
}

export default async function ProductPage(props: PageProps<"/product/[slug]">) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");

  const { slug } = await props.params;
  const [product, catalog] = await Promise.all([
    getProduct(slug),
    getCatalog(),
  ]);

  if (!product) notFound();

  const related = await getRelatedProducts(product.category, product.slug);
  const relatedProducts = [
    ...related,
    ...catalog.products.filter(
      (item) =>
        item.slug !== product.slug &&
        !related.some((candidate) => candidate.slug === item.slug),
    ),
  ].slice(0, 7);

  const breadcrumbs = [
    { name: "پت شاپ هدویگ", href: "/" },
    { name: "محصولات", href: "/products" },
    {
      name: product.categoryLabel,
      href: `/products?category=${product.category}`,
    },
    { name: product.shortTitle },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted JSON-LD generated from local data
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            productJsonLd(product),
            breadcrumbJsonLd(breadcrumbs),
          ]),
        }}
      />

      <TrackRecentlyViewed slug={product.slug} />

      <div className="container-page pt-4">
        <Breadcrumbs items={breadcrumbs} />

        <div className="card-surface mt-4 p-4 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)_300px] lg:gap-5">
            <ProductGallery images={product.images} title={product.title} />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1 text-[11px] text-subtle">
                <span>{product.brand}</span>
                <ChevronLeftIcon size={11} />
                <Link
                  href={`/products?category=${product.category}`}
                  className="transition hover:text-primary"
                >
                  {product.categoryLabel}
                </Link>
              </div>

              <h1 className="mt-2 text-lg font-bold leading-8 text-ink sm:text-xl sm:leading-9">
                {product.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <StarRating
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                  size={15}
                />
                <a
                  href="#reviews"
                  className="text-[11px] text-primary underline-offset-4 hover:underline"
                >
                  {formatNumber(product.reviewCount)} دیدگاه
                </a>
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success">
                  موجود در انبار
                </span>
              </div>

              <p className="mt-3 text-xs leading-6 text-muted">
                {product.shortDescription}
              </p>

              <h2 className="mt-5 text-xs font-bold text-ink">
                ویژگی‌های محصول
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {product.features.map((feature) => (
                  <div
                    key={feature.label}
                    className="rounded-lg border border-line-soft bg-surface px-3 py-2"
                  >
                    <p className="text-[10px] text-subtle">{feature.label}</p>
                    <p className="mt-1 line-clamp-1 text-[11px] font-medium text-ink">
                      {feature.value}
                    </p>
                  </div>
                ))}
              </div>

              <a
                href="#specs"
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
              >
                مشاهده همه مشخصات
                <ChevronLeftIcon size={12} />
              </a>
            </div>

            <PurchaseBox
              product={{
                slug: product.slug,
                shortTitle: product.shortTitle,
                price: product.price,
                oldPrice: product.oldPrice,
                stock: product.stock,
              }}
            />
          </div>
        </div>

        <ServiceStrip />

        <div className="mt-5 sm:mt-6">
          <ProductRail
            title="محصولات مشابه"
            href={`/products?category=${product.category}`}
            products={toCatalogProducts(relatedProducts.slice(0, 7))}
            boxed
            id="related-products-heading"
          />
        </div>

        <ProductTabs
          title={product.shortTitle}
          description={product.description}
          specs={product.specs}
          features={product.features}
          rating={product.rating}
          reviewCount={product.reviewCount}
          reviews={product.reviews}
        />

        <div className="mt-5 sm:mt-6">
          <ProductRail
            title="در کنار این محصول بخرید"
            href="/products?sort=popular"
            products={toCatalogProducts(catalog.bestSellers)}
            boxed
            id="buy-together-heading"
          />
        </div>
      </div>
    </>
  );
}
