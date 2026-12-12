import type { Metadata } from "next";
import { AccountPageHeader, accountService } from "@/features/account";
import { AccountOrdersList } from "@/features/account/client";

export const metadata: Metadata = {
  title: "سفارش‌های من",
};

export default async function AccountOrdersPage() {
  const orders = await accountService.getOrders();

  return (
    <>
      <AccountPageHeader
        title="سفارش‌های من"
        description="وضعیت و جزئیات سفارش‌های ثبت‌شده را پیگیری کنید."
      />
      <AccountOrdersList orders={orders} />
    </>
  );
}
