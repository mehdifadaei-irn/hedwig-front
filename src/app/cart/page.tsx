import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { catalogProducts, toCatalogProducts } from "@/lib/catalog";
import { getCatalog } from "@/lib/data";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "سبد خرید و جزئیات پرداخت سفارش شما در پت شاپ هدویگ.",
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  const { bestSellers, specialOffers } = await getCatalog();

  return (
    <CartView
      recommended={toCatalogProducts(bestSellers)}
      special={toCatalogProducts(specialOffers)}
      allProducts={catalogProducts}
    />
  );
}
