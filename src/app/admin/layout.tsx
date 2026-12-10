import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "پنل مدیریت",
    template: "%s | پنل مدیریت هدویگ",
  },
  description: "پنل مدیریت فروشگاه آنلاین هدویگ",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export const instant = false;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[#f4f6fb]">
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
