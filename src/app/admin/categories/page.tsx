import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { adminCategories } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "دسته‌بندی محصولات",
};

export default function AdminCategoriesPage() {
  return <CategoriesManager categories={adminCategories} />;
}
