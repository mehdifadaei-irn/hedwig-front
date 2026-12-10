import type { Metadata } from "next";
import { AddressManager } from "@/components/account/address-manager";
import { AccountPageHeader } from "@/components/account/page-header";
import { accountService } from "@/lib/account-service";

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
