import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = {
  title: "افزودن محصول",
};

export default function AdminNewProductPage() {
  return <ProductForm />;
}
