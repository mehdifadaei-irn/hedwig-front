import type {
  AdminOrderStatus,
  AdminProductStatus,
  AdminReviewStatus,
  StatusTone,
} from "./admin.types";

export const orderStatusMeta: Record<
  AdminOrderStatus,
  { label: string; tone: StatusTone }
> = {
  pending: { label: "در انتظار بررسی", tone: "warning" },
  processing: { label: "در حال پردازش", tone: "info" },
  shipped: { label: "ارسال شده", tone: "primary" },
  delivered: { label: "تحویل شده", tone: "success" },
  cancelled: { label: "لغو شده", tone: "danger" },
};

export const productStatusMeta: Record<
  AdminProductStatus,
  { label: string; tone: StatusTone }
> = {
  active: { label: "منتشر شده", tone: "success" },
  draft: { label: "پیش‌نویس", tone: "neutral" },
  out: { label: "ناموجود", tone: "danger" },
};

export const reviewStatusMeta: Record<
  AdminReviewStatus,
  { label: string; tone: StatusTone }
> = {
  pending: { label: "در انتظار تأیید", tone: "warning" },
  approved: { label: "تأیید شده", tone: "success" },
  rejected: { label: "رد شده", tone: "danger" },
};

export const orderStatusFlow: AdminOrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
];

export const adminCategoryTitles = [
  "غذای سگ",
  "غذای گربه",
  "کنسرو و غذای تر",
  "تشویقی",
  "اسباب‌بازی",
  "بهداشت و مراقبت",
];

export const adminBrandTitles = [
  "Royal Canin",
  "Soloes",
  "Vitabif",
  "Chested",
  "Josera",
  "Monge",
];

import {
  BagIcon,
  ClipboardIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  PackageIcon,
  PlusIcon,
  SettingsIcon,
  TagIcon,
  UsersIcon,
} from "@/shared/components/ui/icons";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  sub?: boolean;
};

export const ADMIN_NAV_GROUPS: { title: string; items: AdminNavItem[] }[] = [
  {
    title: "فروشگاه",
    items: [
      { label: "داشبورد", href: "/admin", icon: LayoutDashboardIcon },
      { label: "محصولات", href: "/admin/products", icon: PackageIcon },
      {
        label: "افزودن محصول",
        href: "/admin/products/new",
        icon: PlusIcon,
        sub: true,
      },
      { label: "دسته‌بندی", href: "/admin/categories", icon: TagIcon },
      { label: "برندها", href: "/admin/brands", icon: BagIcon },
    ],
  },
  {
    title: "فروش و کاربران",
    items: [
      { label: "سفارش‌ها", href: "/admin/orders", icon: ClipboardIcon },
      { label: "مشتریان", href: "/admin/customers", icon: UsersIcon },
      { label: "نظرات", href: "/admin/reviews", icon: MessageSquareIcon },
    ],
  },
  {
    title: "سیستم",
    items: [{ label: "تنظیمات", href: "/admin/settings", icon: SettingsIcon }],
  },
];
