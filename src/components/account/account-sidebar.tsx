"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BagIcon,
  EditIcon,
  HeartIcon,
  LogOutIcon,
  MapPinIcon,
  UserIcon,
} from "@/components/ui/icons";
import type { AccountStats, AccountUser } from "@/lib/account-types";
import { formatNumber } from "@/lib/format";

const items = [
  { label: "پروفایل کاربر", href: "/account", icon: UserIcon, key: "profile" },
  {
    label: "سفارش‌های من",
    href: "/account/orders",
    icon: BagIcon,
    key: "orders",
  },
  {
    label: "لیست‌های من",
    href: "/account/favorites",
    icon: HeartIcon,
    key: "favorites",
  },
  {
    label: "آدرس‌های من",
    href: "/account/addresses",
    icon: MapPinIcon,
    key: "addresses",
  },
  {
    label: "اطلاعات حساب من",
    href: "/account/profile",
    icon: UserIcon,
    key: "info",
  },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/account") return pathname === "/account";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AccountSidebar({
  user,
  stats,
}: {
  user: AccountUser;
  stats: AccountStats;
}) {
  const pathname = usePathname();

  const counts: Record<string, number> = {
    orders: stats.orders,
    favorites: stats.favorites,
    addresses: stats.addresses,
  };

  return (
    <aside className="card-surface overflow-hidden lg:sticky lg:top-[152px]">
      <div className="flex items-center gap-3 border-b border-line-soft p-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-lg font-bold text-primary">
          {user.firstName.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-ink">
            {user.firstName} {user.lastName}
          </p>
          <p className="mt-0.5 text-[10px] text-subtle" dir="ltr">
            {user.phone}
          </p>
        </div>
        <Link
          href="/account/profile"
          aria-label="ویرایش اطلاعات حساب"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-primary-ghost hover:text-primary"
        >
          <EditIcon size={15} />
        </Link>
      </div>

      <nav aria-label="منوی حساب کاربری" className="p-2">
        <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:flex lg:flex-col">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            const count = counts[item.key];

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] transition ${
                    active
                      ? "bg-primary-ghost font-semibold text-primary"
                      : "text-muted hover:bg-surface-mid hover:text-ink"
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {count !== undefined ? (
                    <span
                      className={`grid min-w-5 place-items-center rounded-full px-1 text-[9px] ${
                        active
                          ? "bg-primary text-white"
                          : "bg-surface-mid text-subtle"
                      }`}
                    >
                      {formatNumber(count)}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}

          <li className="col-span-2 sm:col-span-3 lg:mt-1 lg:border-t lg:border-line-soft lg:pt-1">
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] text-sale transition hover:bg-sale-soft"
            >
              <LogOutIcon size={16} />
              خروج از حساب کاربری
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
