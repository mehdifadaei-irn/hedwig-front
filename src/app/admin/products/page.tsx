import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/products-manager";
import { adminProducts } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "مدیریت محصولات",
};

export default function AdminProductsPage() {
  return <ProductsManager products={adminProducts} />;
}
