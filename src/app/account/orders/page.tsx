import type { Metadata } from "next";
import { AccountOrdersList } from "@/components/account/orders-list";
import { AccountPageHeader } from "@/components/account/page-header";
import { accountService } from "@/lib/account-service";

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
