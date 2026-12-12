"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeftIcon, SearchIcon } from "@/shared/components/ui/icons";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import { accountOrderStatusMeta } from "../account.constants";
import type { AccountOrder, AccountOrderStatus } from "../account.types";
import { AccountStatusBadge } from "./account-status-badge";

const tabs: { value: "all" | AccountOrderStatus; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "pending", label: "در انتظار" },
  { value: "processing", label: "در حال پردازش" },
  { value: "shipped", label: "ارسال شده" },
  { value: "delivered", label: "تحویل شده" },
  { value: "cancelled", label: "لغو شده" },
];

export function AccountOrdersList({ orders }: { orders: AccountOrder[] }) {
  const [status, setStatus] = useState<"all" | AccountOrderStatus>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        acc[order.status] = (acc[order.status] ?? 0) + 1;
        return acc;
      },
      {} as Record<AccountOrderStatus, number>,
    );
  }, [orders]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (!needle) return true;
      return `${order.id} ${order.items.map((item) => item.title).join(" ")}`
        .toLowerCase()
        .includes(needle);
    });
  }, [orders, query, status]);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-3">
        <div className="relative min-w-[180px] flex-1">
          <SearchIcon
            size={15}
            className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-subtle"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو در سفارش‌ها..."
            className="h-9 w-full rounded-lg border border-line bg-surface pe-9 ps-3 text-[11px] outline-none focus:border-primary/40 focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {tabs.map((tab) => {
            const active = status === tab.value;
            const count =
              tab.value === "all" ? orders.length : (counts[tab.value] ?? 0);
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatus(tab.value)}
                className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[10px] transition ${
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
      </div>

      <div className="space-y-3">
        {filtered.map((order) => {
          const meta = accountOrderStatusMeta[order.status];
          return (
            <article key={order.id} className="card-surface overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-4 py-3">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-ink">
                    سفارش #{order.id}
                  </p>
                  <AccountStatusBadge label={meta.label} tone={meta.tone} />
                </div>
                <p className="text-[10px] text-subtle">
                  {order.date} · ساعت {order.time}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="flex items-center gap-2">
                  {order.items.slice(0, 4).map((item) => (
                    <span
                      key={`${order.id}-${item.productId}`}
                      className="relative size-12 overflow-hidden rounded-lg border border-line-soft bg-white"
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="48px"
                        className="object-contain p-1"
                      />
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-muted">
                  {formatNumber(order.items.length)} قلم کالا
                </p>
                <div className="ms-auto flex items-center gap-3">
                  <p className="text-[11px] font-bold text-ink">
                    {formatPrice(order.total)}{" "}
                    <span className="text-[9px] font-normal text-subtle">
                      تومان
                    </span>
                  </p>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-primary/30 px-3 text-[10px] font-medium text-primary transition hover:bg-primary-ghost"
                  >
                    جزئیات سفارش
                    <ChevronLeftIcon size={12} />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 ? (
          <div className="card-surface px-4 py-12 text-center text-[11px] text-muted">
            سفارشی با این مشخصات پیدا نشد.
          </div>
        ) : null}
      </div>
    </>
  );
}
