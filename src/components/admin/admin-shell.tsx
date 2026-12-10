"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BagIcon,
  BellIcon,
  ChevronDownIcon,
  ClipboardIcon,
  ExternalLinkIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  MessageSquareIcon,
  PackageIcon,
  PlusIcon,
  SettingsIcon,
  TagIcon,
  UsersIcon,
  XIcon,
} from "@/components/ui/icons";

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  sub?: boolean;
};

const groups: { title: string; items: NavItem[] }[] = [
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

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/products") {
    return (
      pathname === "/admin/products" ||
      /^\/admin\/products\/\d+\/edit$/.test(pathname)
    );
  }
  if (href === "/admin/orders") {
    return (
      pathname === "/admin/orders" || /^\/admin\/orders\/\d+$/.test(pathname)
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="منوی پنل مدیریت" className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-wider text-white/35">
            {group.title}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2.5 rounded-lg text-xs transition ${
                      item.sub ? "px-3 py-2 ps-9" : "px-3 py-2.5"
                    } ${
                      active
                        ? "bg-white/[0.12] font-semibold text-white"
                        : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {item.sub ? (
                      <span
                        className={`size-1.5 rounded-full ${
                          active ? "bg-accent" : "bg-white/30"
                        }`}
                        aria-hidden="true"
                      />
                    ) : (
                      <Icon size={18} className="shrink-0 opacity-90" />
                    )}
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-[#f4f6fb]">
      <header className="sticky top-0 z-40 flex h-[72px] items-center gap-3 border-b border-line bg-white px-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:px-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="باز کردن منوی مدیریت"
          className="grid size-9 place-items-center rounded-lg text-primary transition hover:bg-primary-ghost lg:hidden"
        >
          <MenuIcon size={22} />
        </button>

        <Link
          href="/admin"
          className="flex items-center gap-2"
          aria-label="پنل مدیریت هدویگ"
        >
          <Image
            src="/brand/logo.svg"
            alt=""
            width={38}
            height={27}
            priority
            unoptimized
            className="h-7 w-auto"
          />
          <span className="text-lg font-bold text-primary">هدویگ</span>
          <span className="hidden rounded-full bg-primary-ghost px-2 py-0.5 text-[10px] font-medium text-primary sm:inline">
            پنل مدیریت
          </span>
        </Link>

        <div className="ms-auto flex items-center gap-1.5">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary sm:inline-flex"
          >
            <ExternalLinkIcon size={14} />
            مشاهده سایت
          </Link>

          <button
            type="button"
            aria-label="اعلان‌ها"
            className="relative grid size-9 place-items-center rounded-lg text-muted transition hover:bg-surface-mid hover:text-primary"
          >
            <BellIcon size={19} />
            <span className="absolute end-1.5 top-1.5 size-1.5 rounded-full bg-sale ring-2 ring-white" />
          </button>

          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg px-1.5 transition hover:bg-surface-mid"
            aria-label="حساب مدیر"
          >
            <span className="grid size-7 place-items-center rounded-full bg-primary text-[11px] font-bold text-white">
              م
            </span>
            <span className="hidden text-start sm:block">
              <span className="block text-[11px] font-semibold text-ink">
                مدیر هدویگ
              </span>
              <span className="block text-[9px] text-subtle">
                admin@hedwig.com
              </span>
            </span>
            <ChevronDownIcon
              size={14}
              className="hidden text-subtle sm:block"
            />
          </button>
        </div>
      </header>

      <div className="flex">
        <aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-[264px] shrink-0 overflow-y-auto border-e border-white/5 bg-primary p-4 lg:block">
          <AdminNav />
          <div className="mt-8 rounded-xl bg-white/[0.06] p-3">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-accent text-xs font-bold text-primary">
                م
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-white">
                  مدیر هدویگ
                </p>
                <p className="truncate text-[9px] text-white/45">
                  admin@hedwig.com
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="mt-3 flex items-center gap-1.5 text-[10px] text-white/55 transition hover:text-white"
            >
              <LogOutIcon size={13} />
              خروج از پنل
            </Link>
          </div>
        </aside>

        <main id="admin-main" className="min-w-0 flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="بستن منوی مدیریت"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-primary/45 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="منوی مدیریت"
            className="absolute inset-y-0 start-0 flex w-[86%] max-w-[300px] flex-col overflow-y-auto bg-primary p-4 shadow-float"
          >
            <div className="mb-6 flex items-center justify-between">
              <Link href="/admin" className="flex items-center gap-2">
                <Image
                  src="/brand/logo.svg"
                  alt=""
                  width={36}
                  height={26}
                  unoptimized
                />
                <span className="text-lg font-bold text-white">هدویگ</span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن منو"
                className="grid size-9 place-items-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <XIcon size={20} />
              </button>
            </div>
            <AdminNav onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
