import type { Metadata } from "next";
import { adminCategories } from "@/features/admin";
import { CategoriesManager } from "@/features/admin/client";

export const metadata: Metadata = {
  title: "دسته‌بندی محصولات",
};

export default function AdminCategoriesPage() {
  return <CategoriesManager categories={adminCategories} />;
}
