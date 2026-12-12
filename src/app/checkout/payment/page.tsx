import type { Metadata } from "next";
import { PaymentView } from "@/features/checkout/client";

export const metadata: Metadata = {
  title: "پرداخت سفارش",
  description: "انتخاب شیوه پرداخت و ثبت نهایی سفارش در پت شاپ هدویگ.",
  robots: { index: false, follow: true },
};

export default function PaymentPage() {
  return <PaymentView />;
}
