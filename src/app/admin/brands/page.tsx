import type { Metadata } from "next";
import { BrandsManager } from "@/components/admin/brands-manager";
import { adminBrands } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "برندها",
};

export default function AdminBrandsPage() {
  return <BrandsManager brands={adminBrands} />;
}
