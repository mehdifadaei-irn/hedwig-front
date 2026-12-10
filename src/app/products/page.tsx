import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { toCatalogProducts } from "@/lib/catalog";
import { getCatalog } from "@/lib/data";
import { breadcrumbJsonLd, itemListJsonLd, jsonLdScript } from "@/lib/seo";

export const metadata: Metadata = {
  title: "خرید محصولات پت شاپ | غذای سگ، گربه و لوازم",
  description:
    "همه محصولات پت شاپ آنلاین هدویگ را در یک صفحه ببینید: غذای خشک و تر سگ و گربه، تشویقی، اسباب‌بازی و لوازم بهداشتی با ارسال سریع و ضمانت اصالت.",
  alternates: { canonical: "/products" },
  openGraph: {
    title: "خرید محصولات پت شاپ هدویگ",
    description:
      "غذای سگ و گربه، تشویقی، اسباب‌بازی و لوازم بهداشتی حیوانات خانگی با تخفیف و ارسال سریع.",
    url: "/products",
  },
};

export default async function ProductsPage() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const { products } = await getCatalog();

  const breadcrumbs = [
    { name: "پت شاپ هدویگ", href: "/" },
    { name: "محصولات", href: "/products" },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted JSON-LD generated from local data
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            breadcrumbJsonLd(breadcrumbs),
            itemListJsonLd(products, "محصولات پت شاپ هدویگ"),
          ]),
        }}
      />

      <div className="container-page pt-4">
        <Breadcrumbs items={breadcrumbs} />
        <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-ink sm:text-2xl">
              محصولات پت شاپ هدویگ
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-6 text-muted">
              غذای خشک و تر سگ و گربه، تشویقی، اسباب‌بازی و لوازم بهداشتی؛ با
              ضمانت اصالت، تاریخ انقضای معتبر و ارسال سریع به سراسر ایران.
            </p>
          </div>
          <p className="text-[11px] text-subtle">
            {new Intl.NumberFormat("fa-IR").format(products.length)} کالا موجود
          </p>
        </div>
      </div>

      <CatalogBrowser products={toCatalogProducts(products)} />
    </>
  );
}
