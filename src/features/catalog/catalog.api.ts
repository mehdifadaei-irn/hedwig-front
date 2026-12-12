import { cacheLife, cacheTag } from "next/cache";
import {
  bestSellers,
  categories,
  catProducts,
  dogProducts,
  productBySlug,
  products,
  specialOffers,
} from "./catalog.mock";

export async function getCatalog() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  return {
    products,
    categories,
    specialOffers,
    bestSellers,
    dogProducts,
    catProducts,
  };
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");

  return productBySlug.get(slug) ?? null;
}

export async function getRelatedProducts(
  category: string,
  excludeSlug: string,
) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");

  return products
    .filter(
      (product) =>
        product.category === category && product.slug !== excludeSlug,
    )
    .slice(0, 7);
}
