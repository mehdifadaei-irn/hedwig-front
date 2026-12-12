"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AdminCard,
  AdminPageHeader,
  AdminPagination,
  StatusBadge,
  TableScroll,
} from "@/features/admin/components/ui";
import {
  DownloadIcon,
  EyeIcon,
  SearchIcon,
  TrashIcon,
} from "@/shared/components/ui/icons";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import { orderStatusMeta } from "../admin.constants";
import type { AdminOrder, AdminOrderStatus } from "../admin.types";

const statusTabs: { value: "all" | AdminOrderStatus; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "pending", label: "در انتظار" },
  { value: "processing", label: "در حال پردازش" },
  { value: "shipped", label: "ارسال شده" },
  { value: "delivered", label: "تحویل شده" },
  { value: "cancelled", label: "لغو شده" },
];

export function OrdersManager({ orders }: { orders: AdminOrder[] }) {
  const [rows, setRows] = useState(orders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | AdminOrderStatus>("all");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (!needle) return true;
      return `${order.id} ${order.customer} ${order.phone}`
        .toLowerCase()
        .includes(needle);
    });
  }, [rows, query, status]);

  function removeOrder(id: string) {
    setRows((current) => current.filter((order) => order.id !== id));
    setToast("سفارش حذف شد");
  }

  const counts = useMemo(() => {
    return rows.reduce(
      (acc, order) => {
        acc[order.status] = (acc[order.status] ?? 0) + 1;
        return acc;
      },
      {} as Record<AdminOrderStatus, number>,
    );
  }, [rows]);

  return (
    <>
      <AdminPageHeader
        title="مدیریت سفارش‌ها"
        description="پیگیری، تغییر وضعیت و بررسی جزئیات سفارش‌های فروشگاه."
        actions={
          <button
            type="button"
            onClick={() => setToast("فایل خروجی آماده شد")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
          >
            <DownloadIcon size={14} />
            خروجی اکسل
          </button>
        }
      />

      <AdminCard className="mb-3 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {statusTabs.map((tab) => {
            const active = status === tab.value;
            const count =
              tab.value === "all" ? rows.length : (counts[tab.value] ?? 0);
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatus(tab.value)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] transition ${
                  active
                    ? "bg-primary font-semibold text-white"
                    : "bg-surface text-muted hover:bg-surface-mid"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                    active ? "bg-white/20" : "bg-white"
                  }`}
                >
                  {formatNumber(count)}
                </span>
              </button>
            );
          })}
        </div>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-line-soft p-3">
          <div className="relative max-w-sm">
            <SearchIcon
              size={15}
              className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-subtle"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجوی کد سفارش، نام یا موبایل مشتری..."
              className="h-9 w-full rounded-lg border border-line bg-surface pe-9 ps-3 text-[11px] outline-none transition placeholder:text-subtle focus:border-primary/40 focus:bg-white focus:ring-2 focus:ring-primary/10"
            />
          </div>
        </div>

        <TableScroll>
          <table className="w-full min-w-[900px] text-right text-[11px]">
            <thead className="bg-surface text-[10px] text-muted">
              <tr>
                <th className="px-4 py-2.5 font-medium">کد سفارش</th>
                <th className="px-3 py-2.5 font-medium">مشتری</th>
                <th className="px-3 py-2.5 font-medium">تاریخ</th>
                <th className="px-3 py-2.5 font-medium">مبلغ کل</th>
                <th className="px-3 py-2.5 font-medium">پرداخت</th>
                <th className="px-3 py-2.5 font-medium">وضعیت</th>
                <th className="px-3 py-2.5 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {filtered.map((order) => {
                const meta = orderStatusMeta[order.status];
                return (
                  <tr key={order.id} className="transition hover:bg-surface/60">
                    <td className="px-4 py-2.5 font-semibold text-ink">
                      #{order.id}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-ink">{order.customer}</p>
                      <p className="mt-0.5 text-[9px] text-subtle">
                        {order.phone}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-muted">
                      {order.date}
                      <span className="ms-1 text-[9px] text-subtle">
                        {order.time}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-semibold text-ink">
                        {formatPrice(order.total)}
                      </span>
                      <span className="ms-1 text-[9px] text-subtle">تومان</span>
                    </td>
                    <td className="px-3 py-2.5 text-muted">{order.payment}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-0.5">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          aria-label={`مشاهده سفارش ${order.id}`}
                          className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-primary-ghost hover:text-primary"
                        >
                          <EyeIcon size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeOrder(order.id)}
                          aria-label={`حذف سفارش ${order.id}`}
                          className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-sale-soft hover:text-sale"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>

        {filtered.length === 0 ? (
          <div className="px-4 py-12 text-center text-[11px] text-muted">
            سفارشی با این مشخصات پیدا نشد.
          </div>
        ) : null}

        <AdminPagination current={filtered.length} total={orders.length} />
      </AdminCard>

      {toast ? (
        <output
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-xs text-white shadow-float"
        >
          {toast}
        </output>
      ) : null}
    </>
  );
}
