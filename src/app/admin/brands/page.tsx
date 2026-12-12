import type { Metadata } from "next";
import { adminBrands } from "@/features/admin";
import { BrandsManager } from "@/features/admin/client";

export const metadata: Metadata = {
  title: "برندها",
};

export default function AdminBrandsPage() {
  return <BrandsManager brands={adminBrands} />;
}
