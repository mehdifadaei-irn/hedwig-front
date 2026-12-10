import type { Metadata } from "next";
import { connection } from "next/server";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { accountService } from "@/lib/account-service";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "حساب کاربری",
    template: "%s | حساب کاربری هدویگ",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const { user, stats } = await accountService.getDashboard();

  return (
    <div className="container-page py-5">
      <div className="grid gap-4 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start">
        <AccountSidebar user={user} stats={stats} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
