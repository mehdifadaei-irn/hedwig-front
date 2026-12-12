import type { Metadata } from "next";
import { adminOrders } from "@/features/admin";
import { OrdersManager } from "@/features/admin/client";

export const metadata: Metadata = {
  title: "مدیریت سفارش‌ها",
};

export default function AdminOrdersPage() {
  return <OrdersManager orders={adminOrders} />;
}
