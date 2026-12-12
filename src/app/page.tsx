import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import {
  getCatalog,
  itemListJsonLd,
  toCatalogProducts,
} from "@/features/catalog";
import {
  BestSellerBox,
  BrandStrip,
  CategoryStrip,
  DeliveryBanner,
  Hero,
  PromoBanners,
  SpecialOfferBox,
} from "@/features/home";
import { ProductRail } from "@/features/product/client";
import { jsonLdScript } from "@/shared/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const {
    categories,
    specialOffers,
    bestSellers,
    dogProducts,
    catProducts,
    products,
  } = await getCatalog();

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted JSON-LD generated from local data
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            itemListJsonLd(products, "محصولات پت شاپ هدویگ"),
          ),
        }}
      />

      <Hero />

      <div className="container-page flex flex-col gap-5 py-5 sm:gap-7 sm:py-7">
        <CategoryStrip categories={categories} />

        <SpecialOfferBox products={toCatalogProducts(specialOffers)} />

        <BestSellerBox products={toCatalogProducts(bestSellers)} />

        <BrandStrip />

        <ProductRail
          title="محصولات سگ"
          href="/products?category=dog"
          products={toCatalogProducts(dogProducts)}
          id="dog-products-heading"
        />

        <PromoBanners />

        <ProductRail
          title="محصولات گربه"
          href="/products?category=cat"
          products={toCatalogProducts(catProducts)}
          id="cat-products-heading"
        />

        <DeliveryBanner />

        <ProductRail
          title="جدیدترین محصولات هدویگ"
          href="/products?sort=newest"
          products={toCatalogProducts(products.slice(0, 7))}
          id="new-products-heading"
        />

        <PromoBanners className="hidden sm:block" />
      </div>
    </>
  );
}
