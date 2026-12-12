import type { Metadata } from "next";
import Link from "next/link";
import { adminCustomers } from "@/features/admin";
import {
  AdminCard,
  AdminPageHeader,
  AdminPagination,
  StatCard,
  StatusBadge,
  TableScroll,
} from "@/features/admin/client";
import { EyeIcon, UsersIcon } from "@/shared/components/ui/icons";
import { formatNumber, formatPrice } from "@/shared/lib/format";

export const metadata: Metadata = {
  title: "مشتریان",
};

export default function AdminCustomersPage() {
  const active = adminCustomers.filter(
    (customer) => customer.status === "active",
  );
  const totalSpent = adminCustomers.reduce(
    (sum, customer) => sum + customer.spent,
    0,
  );

  return (
    <>
      <AdminPageHeader
        title="مشتریان"
        description="فهرست مشتریان فروشگاه، تعداد سفارش‌ها و مجموع خرید."
        actions={
          <Link
            href="/admin/orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
          >
            مشاهده سفارش‌ها
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="کل مشتریان"
          value={adminCustomers.length}
          icon={<UsersIcon size={21} />}
        />
        <StatCard
          label="مشتریان فعال"
          value={active.length}
          icon={<UsersIcon size={21} />}
          tone="success"
        />
        <StatCard
          label="مجموع خرید مشتریان"
          value={`${formatPrice(totalSpent)} تومان`}
          icon={<UsersIcon size={21} />}
          tone="info"
        />
      </div>

      <AdminCard className="mt-3 overflow-hidden">
        <TableScroll>
          <table className="w-full min-w-[760px] text-right text-[11px]">
            <thead className="bg-surface text-[10px] text-muted">
              <tr>
                <th className="px-4 py-2.5 font-medium">مشتری</th>
                <th className="px-3 py-2.5 font-medium">موبایل</th>
                <th className="px-3 py-2.5 font-medium">سفارش‌ها</th>
                <th className="px-3 py-2.5 font-medium">مجموع خرید</th>
                <th className="px-3 py-2.5 font-medium">تاریخ عضویت</th>
                <th className="px-3 py-2.5 font-medium">وضعیت</th>
                <th className="px-3 py-2.5 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {adminCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-surface/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="grid size-8 place-items-center rounded-full bg-primary-ghost text-[10px] font-bold text-primary">
                        {customer.name.slice(0, 1)}
                      </span>
                      <div>
                        <p className="font-medium text-ink">{customer.name}</p>
                        <p className="mt-0.5 text-[9px] text-subtle">
                          {customer.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-muted" dir="ltr">
                    {customer.phone}
                  </td>
                  <td className="px-3 py-3 text-muted">
                    {formatNumber(customer.orders)}
                  </td>
                  <td className="px-3 py-3 font-semibold text-ink">
                    {formatPrice(customer.spent)}
                  </td>
                  <td className="px-3 py-3 text-muted">{customer.joined}</td>
                  <td className="px-3 py-3">
                    <StatusBadge
                      label={customer.status === "active" ? "فعال" : "مسدود"}
                      tone={customer.status === "active" ? "success" : "danger"}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      href="/admin/orders"
                      aria-label={`مشاهده سفارش‌های ${customer.name}`}
                      className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-primary-ghost hover:text-primary"
                    >
                      <EyeIcon size={15} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        <AdminPagination
          current={adminCustomers.length}
          total={adminCustomers.length}
        />
      </AdminCard>
    </>
  );
}
