import type { Metadata } from "next";
import Link from "next/link";
import type { ComponentType } from "react";
import { AccountStatusBadge } from "@/components/account/account-status-badge";
import { FavoriteCard } from "@/components/account/favorite-card";
import { AccountPageHeader } from "@/components/account/page-header";
import {
  BagIcon,
  ChevronLeftIcon,
  HeartIcon,
  MapPinIcon,
  PackageIcon,
  UserIcon,
} from "@/components/ui/icons";
import { accountService } from "@/lib/account-service";
import { type AccountStats, accountOrderStatusMeta } from "@/lib/account-types";
import { formatNumber, formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "پروفایل کاربر",
};

const statsMeta: {
  key: keyof AccountStats;
  label: string;
  href: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  tone: string;
}[] = [
  {
    key: "orders",
    label: "سفارش‌های من",
    href: "/account/orders",
    icon: BagIcon,
    tone: "bg-primary-ghost text-primary",
  },
  {
    key: "favorites",
    label: "لیست‌های من",
    href: "/account/favorites",
    icon: HeartIcon,
    tone: "bg-sale-soft text-sale",
  },
  {
    key: "addresses",
    label: "آدرس‌های من",
    href: "/account/addresses",
    icon: MapPinIcon,
    tone: "bg-success-soft text-success",
  },
];

export default async function AccountDashboardPage() {
  const { user, stats, recentOrders, favorites } =
    await accountService.getDashboard();

  return (
    <>
      <AccountPageHeader
        title="پروفایل کاربر"
        description="خلاصه حساب، سفارش‌های اخیر و لیست علاقه‌مندی‌های شما."
        actions={
          <Link
            href="/account/profile"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
          >
            <UserIcon size={14} />
            ویرایش اطلاعات
          </Link>
        }
      />

      <section className="relative overflow-hidden rounded-xl bg-primary p-5 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-10 -top-16 size-48 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-wrap items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/15 text-xl font-bold">
            {user.firstName.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/65">خوش آمدید</p>
            <h2 className="mt-1 text-xl font-bold">
              {user.firstName} {user.lastName}
            </h2>
            <p className="mt-1 text-[11px] text-white/70" dir="ltr">
              {user.phone} · {user.email}
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex h-9 items-center gap-1 rounded-lg bg-white px-4 text-[11px] font-semibold text-primary transition hover:bg-primary-ghost"
          >
            ادامه خرید
            <ChevronLeftIcon size={14} />
          </Link>
        </div>
      </section>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {statsMeta.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              className="card-surface flex items-center gap-3 p-4 transition hover:border-primary/25 hover:shadow-card"
            >
              <span
                className={`grid size-10 place-items-center rounded-xl ${item.tone}`}
              >
                <Icon size={19} />
              </span>
              <div>
                <p className="text-[10px] text-muted">{item.label}</p>
                <p className="mt-0.5 text-lg font-bold text-ink">
                  {formatNumber(stats[item.key])}
                </p>
              </div>
              <ChevronLeftIcon size={15} className="ms-auto text-subtle" />
            </Link>
          );
        })}
      </div>

      <section className="card-surface mt-3 p-4">
        <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <PackageIcon size={16} className="text-primary" />
            سفارش‌های اخیر
          </h2>
          <Link
            href="/account/orders"
            className="text-[10px] font-medium text-primary hover:underline"
          >
            مشاهده همه
          </Link>
        </div>

        <ul className="divide-y divide-line-soft">
          {recentOrders.map((order) => {
            const meta = accountOrderStatusMeta[order.status];
            return (
              <li key={order.id}>
                <Link
                  href={`/account/orders/${order.id}`}
                  className="flex flex-wrap items-center gap-3 py-3 transition hover:opacity-80"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface text-primary">
                    <BagIcon size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-ink">
                      سفارش #{order.id}
                    </p>
                    <p className="mt-0.5 text-[9px] text-subtle">
                      {order.date} · {formatNumber(order.items.length)} قلم کالا
                    </p>
                  </div>
                  <AccountStatusBadge label={meta.label} tone={meta.tone} />
                  <span className="text-[11px] font-bold text-ink">
                    {formatPrice(order.total)}{" "}
                    <span className="text-[9px] font-normal text-subtle">
                      تومان
                    </span>
                  </span>
                  <ChevronLeftIcon size={14} className="text-subtle" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card-surface mt-3 rounded-xl border border-line bg-white p-4">
        <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <HeartIcon size={16} className="text-sale" />
            لیست‌های من
          </h2>
          <Link
            href="/account/favorites"
            className="text-[10px] font-medium text-primary hover:underline"
          >
            مشاهده همه
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {favorites.slice(0, 8).map((favorite) => (
            <FavoriteCard
              key={favorite.id}
              favorite={favorite}
              removable={false}
            />
          ))}
        </div>
      </section>
    </>
  );
}
