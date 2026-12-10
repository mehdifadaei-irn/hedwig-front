import type { Metadata } from "next";
import { CheckoutAddressView } from "@/components/checkout/checkout-address-view";

export const metadata: Metadata = {
  title: "آدرس و ارسال",
  description: "انتخاب آدرس و شیوه ارسال سفارش در پت شاپ هدویگ.",
  robots: { index: false, follow: true },
};

export default function CheckoutPage() {
  return <CheckoutAddressView />;
}
