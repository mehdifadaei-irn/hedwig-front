import type { Metadata } from "next";
import { OrdersManager } from "@/components/admin/orders-manager";
import { adminOrders } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "مدیریت سفارش‌ها",
};

export default function AdminOrdersPage() {
  return <OrdersManager orders={adminOrders} />;
}
