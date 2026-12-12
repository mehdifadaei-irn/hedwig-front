import type { Metadata } from "next";
import { adminProducts } from "@/features/admin";
import { ProductsManager } from "@/features/admin/client";

export const metadata: Metadata = {
  title: "مدیریت محصولات",
};

export default function AdminProductsPage() {
  return <ProductsManager products={adminProducts} />;
}
