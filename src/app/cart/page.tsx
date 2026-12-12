import type { Metadata } from "next";
import { CartView } from "@/features/cart/client";
import {
  catalogProducts,
  getCatalog,
  toCatalogProducts,
} from "@/features/catalog";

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
