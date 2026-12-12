"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  LoginIcon,
  MapPinIcon,
  MenuIcon,
  XIcon,
} from "@/shared/components/ui/icons";

type NavItem = {
  label: string;
  href: string;
};

export function MobileMenu({
  items,
  cartButton,
}: {
  items: readonly NavItem[];
  cartButton: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="باز کردن منو"
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-xl text-primary transition hover:bg-primary-ghost lg:hidden"
      >
        <MenuIcon size={24} />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="بستن منو"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="منوی سایت"
            className="absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-float"
          >
            <div className="mb-6 flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2"
                aria-label="هدویگ، صفحه اصلی"
              >
                <Image
                  src="/brand/logo.svg"
                  alt=""
                  width={40}
                  height={29}
                  unoptimized
                />
                <span className="text-xl font-bold text-primary">هدویگ</span>
              </Link>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن منو"
                className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-surface-mid"
              >
                <XIcon size={22} />
              </button>
            </div>

            <Link
              href="/account/addresses"
              onClick={() => setOpen(false)}
              className="mb-4 inline-flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2 text-xs font-medium text-accent-deep"
            >
              <MapPinIcon size={16} />
              انتخاب آدرس
            </Link>

            <nav aria-label="دسته‌بندی محصولات" className="flex flex-col">
              {items.map((item) => (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 border-b border-line-soft py-3 text-sm font-medium text-ink transition hover:text-primary"
                >
                  <Image
                    src="/icons/paw.svg"
                    alt=""
                    width={16}
                    height={20}
                    unoptimized
                    className="opacity-70"
                  />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-5 grid gap-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-primary/40 text-sm font-semibold text-primary"
              >
                <LoginIcon size={20} />
                ورود | ثبت نام
              </Link>
              <div className="flex items-center justify-between rounded-xl bg-surface px-3 py-2">
                <span className="text-sm text-muted">سبد خرید</span>
                {cartButton}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
