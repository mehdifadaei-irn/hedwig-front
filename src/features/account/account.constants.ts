import type { AccountOrderStatus, AccountTone } from "./account.types";

export const accountOrderStatusMeta: Record<
  AccountOrderStatus,
  { label: string; tone: AccountTone }
> = {
  pending: { label: "در انتظار بررسی", tone: "warning" },
  processing: { label: "در حال پردازش", tone: "info" },
  shipped: { label: "ارسال شده", tone: "primary" },
  delivered: { label: "تحویل شده", tone: "success" },
  cancelled: { label: "لغو شده", tone: "danger" },
};

export const accountOrderFlow: AccountOrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
];

import {
  BagIcon,
  HeartIcon,
  MapPinIcon,
  UserIcon,
} from "@/shared/components/ui/icons";

export const ACCOUNT_MENU_ITEMS = [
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
