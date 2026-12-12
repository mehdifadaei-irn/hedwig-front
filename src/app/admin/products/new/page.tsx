import type { Metadata } from "next";
import { ProductForm } from "@/features/admin/client";

export const metadata: Metadata = {
  title: "افزودن محصول",
};

export default function AdminNewProductPage() {
  return <ProductForm />;
}
