import type { Metadata } from "next";

export const instant = false;

import { redirect } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminProduct } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "ویرایش محصول",
};

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getAdminProduct(id);

  if (!product) redirect("/admin/products");

  return <ProductForm product={product} />;
}
