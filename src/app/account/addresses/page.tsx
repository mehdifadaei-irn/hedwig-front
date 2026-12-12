import type { Metadata } from "next";
import { AccountPageHeader, accountService } from "@/features/account";
import { AddressManager } from "@/features/account/client";

export const metadata: Metadata = {
  title: "آدرس‌های من",
};

export default async function AccountAddressesPage() {
  const addresses = await accountService.getAddresses();

  return (
    <>
      <AccountPageHeader
        title="آدرس‌های من"
        description="آدرس‌های تحویل سفارش را مدیریت کنید و آدرس پیش‌فرض را انتخاب کنید."
      />
      <AddressManager addresses={addresses} />
    </>
  );
}
