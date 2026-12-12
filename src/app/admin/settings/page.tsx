import type { Metadata } from "next";
import { SettingsForm } from "@/features/admin/client";

export const metadata: Metadata = {
  title: "تنظیمات",
};

export default function AdminSettingsPage() {
  return <SettingsForm />;
}
