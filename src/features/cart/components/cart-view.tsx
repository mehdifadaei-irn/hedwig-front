"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CatalogProduct } from "@/features/catalog";
import { CheckoutSteps } from "@/features/checkout/components/checkout-steps";
import { ProductRail } from "@/features/product/components/product-rail";
import { readRecentlyViewed } from "@/features/product/product.recently-viewed";
import { buttonClass } from "@/shared/components/ui/button";
import {
  CartIcon,
  CheckCircleIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  TrashIcon,
  TruckIcon,
} from "@/shared/components/ui/icons";
import { Price } from "@/shared/components/ui/price";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import { useCart } from "../cart.hooks";

const LATER_KEY = "hedwig:later:v1";
const FREE_SHIPPING = 5_000_000;

type CartViewProps = {
  recommended: CatalogProduct[];
  special: CatalogProduct[];
  allProducts: CatalogProduct[];
};

export function CartView({ recommended, special, allProducts }: CartViewProps) {
  const {
    items,
    count,
    subtotal,
    oldSubtotal,
    savings,
    ready,
    add,
    remove,
    setQty,
    clear,
  } = useCart();
  const [saved, setSaved] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const parsed: unknown = JSON.parse(
        window.localStorage.getItem(LATER_KEY) ?? "[]",
      );
      if (Array.isArray(parsed)) {
        setSaved(
          parsed.filter((item): item is string => typeof item === "string"),
        );
      }
    } catch {
      setSaved([]);
    }

    setRecentSlugs(readRecentlyViewed());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  function saveForLater(slug: string) {
    const next = [...new Set([...saved, slug])];
    setSaved(next);
    window.localStorage.setItem(LATER_KEY, JSON.stringify(next));
    remove(slug);
    setToast("محصول به خرید بعدی منتقل شد");
  }

  function moveToCart(slug: string) {
    add(slug, 1);
    const next = saved.filter((item) => item !== slug);
    setSaved(next);
    window.localStorage.setItem(LATER_KEY, JSON.stringify(next));
    setToast("محصول به سبد خرید اضافه شد");
  }

  const productMap = useMemo(
    () => new Map(allProducts.map((product) => [product.slug, product])),
    [allProducts],
  );

  const savedProducts = saved
    .map((slug) => productMap.get(slug))
    .filter((product): product is CatalogProduct => product !== undefined);

  const recentProducts = recentSlugs
    .map((slug) => productMap.get(slug))
    .filter((product): product is CatalogProduct => product !== undefined);

  const remaining = Math.max(0, FREE_SHIPPING - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);

  if (!ready) {
    return (
      <div className="container-page py-6">
        <div className="h-20 animate-pulse rounded-xl bg-surface-mid" />
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="h-[420px] animate-pulse rounded-xl bg-surface-mid" />
          <div className="h-[320px] animate-pulse rounded-xl bg-surface-mid" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-4">
        <CheckoutSteps current={1} />
        <div className="card-surface mt-6 flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-primary-ghost text-primary">
            <CartIcon size={30} />
          </span>
          <h1 className="text-lg font-bold text-ink">سبد خرید شما خالی است</h1>
          <p className="max-w-sm text-xs leading-6 text-muted">
            هنوز محصولی به سبد خرید اضافه نکرده‌اید. از میان محصولات پرفروش و
            پیشنهادهای ویژه هدویگ انتخاب کنید.
          </p>
          <Link
            href="/products"
            className={buttonClass("primary", "md", "mt-2")}
          >
            مشاهده محصولات
          </Link>
        </div>

        <div className="mt-6">
          <ProductRail
            title="پیشنهادهای ویژه هدویگ"
            href="/products?sort=discount"
            products={special}
            boxed
            id="cart-special-heading"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-4">
      <CheckoutSteps current={1} />

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <section
          aria-labelledby="cart-items-heading"
          className="card-surface p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft pb-3">
            <h1
              id="cart-items-heading"
              className="text-base font-bold text-ink"
            >
              سبد خرید
              <span className="ms-2 text-xs font-normal text-subtle">
                ({formatNumber(count)} کالا)
              </span>
            </h1>
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-1 text-[11px] text-subtle transition hover:text-sale"
            >
              <TrashIcon size={14} />
              حذف همه
            </button>
          </div>

          <ul className="divide-y divide-line-soft">
            {items.map(({ product, qty }) => (
              <li key={product.slug} className="flex gap-3 py-4 sm:gap-4">
                <Link
                  href={`/product/${product.slug}`}
                  className="relative size-[88px] shrink-0 overflow-hidden rounded-lg border border-line-soft bg-white sm:size-[104px]"
                  aria-label={product.title}
                >
                  <Image
                    src={product.images[0].src}
                    alt={product.images[0].alt}
                    fill
                    sizes="104px"
                    className="object-contain p-1.5"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${product.slug}`}
                    className="line-clamp-2 text-xs leading-6 text-ink transition hover:text-primary"
                  >
                    {product.title}
                  </Link>
                  <p className="mt-0.5 text-[10px] text-subtle">
                    {product.brand}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <Price product={product} size="sm" />

                    <div className="flex items-center gap-2">
                      <div className="flex h-9 items-center rounded-lg border border-line bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            qty > 1
                              ? setQty(product.slug, qty - 1)
                              : remove(product.slug)
                          }
                          aria-label={
                            qty > 1 ? "کاهش تعداد" : "حذف از سبد خرید"
                          }
                          className="grid size-8 place-items-center text-muted transition hover:text-primary"
                        >
                          {qty > 1 ? (
                            <MinusIcon size={14} />
                          ) : (
                            <TrashIcon size={14} />
                          )}
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold tabular-nums">
                          {formatNumber(qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(product.slug, qty + 1)}
                          aria-label="افزایش تعداد"
                          className="grid size-8 place-items-center text-muted transition hover:text-primary"
                          disabled={qty >= product.stock}
                        >
                          <PlusIcon size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => saveForLater(product.slug)}
                        className="rounded-lg border border-line px-2 py-1.5 text-[10px] text-muted transition hover:border-primary/30 hover:text-primary"
                      >
                        بعداً می‌خرم
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="lg:sticky lg:top-[152px]">
          <section
            aria-labelledby="cart-summary-heading"
            className="card-surface p-4 sm:p-5"
          >
            <h2
              id="cart-summary-heading"
              className="border-b border-line-soft pb-3 text-sm font-bold text-ink"
            >
              جزئیات پرداخت
            </h2>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">
                  مجموع قیمت کالاها ({formatNumber(count)} کالا)
                </dt>
                <dd className="font-medium text-ink">
                  {formatPrice(oldSubtotal)} تومان
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg bg-success-soft px-2 py-2">
                <dt className="text-success">سود شما از خرید</dt>
                <dd className="font-semibold text-success">
                  {formatPrice(savings)} تومان
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line-soft pt-3 text-sm">
                <dt className="font-semibold text-ink">مجموع سبد خرید</dt>
                <dd className="font-bold text-ink">
                  {formatPrice(subtotal)} تومان
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-lg bg-surface p-3">
              <div className="flex items-center justify-between gap-2 text-[10px] text-muted">
                <span className="inline-flex items-center gap-1">
                  <TruckIcon size={14} className="text-primary" />
                  {remaining > 0 ? "تا ارسال رایگان" : "ارسال شما رایگان است"}
                </span>
                <span>
                  {remaining > 0 ? `${formatPrice(remaining)} تومان` : "🎉"}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            <Link
              href="/checkout"
              className={buttonClass("primary", "lg", "mt-4 w-full")}
            >
              ادامه فرآیند خرید
            </Link>

            <p className="mt-3 text-center text-[10px] leading-5 text-subtle">
              مبلغ سفارش هنوز پرداخت نشده و در صورت اتمام موجودی، کالاها از سبد
              حذف می‌شوند.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line-soft pt-3">
              <span className="flex items-center gap-1.5 text-[10px] text-muted">
                <ShieldCheckIcon size={16} className="text-primary" />
                پرداخت امن
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-muted">
                <TruckIcon size={16} className="text-primary" />
                ارسال سریع
              </span>
            </div>
          </section>

          {savedProducts.length > 0 ? (
            <section className="card-surface mt-4 p-4">
              <h2 className="text-xs font-bold text-ink">خرید بعدی</h2>
              <ul className="mt-3 space-y-3">
                {savedProducts.map((product) => (
                  <li key={product.slug} className="flex items-center gap-2">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-md border border-line-soft bg-white">
                      <Image
                        src={product.images[0].src}
                        alt={product.images[0].alt}
                        fill
                        sizes="48px"
                        className="object-contain p-1"
                      />
                    </div>
                    <p className="line-clamp-2 min-w-0 flex-1 text-[10px] leading-4 text-muted">
                      {product.shortTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => moveToCart(product.slug)}
                      className="shrink-0 rounded-md border border-line px-2 py-1 text-[10px] text-primary transition hover:bg-primary-ghost"
                    >
                      افزودن
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>

      <div className="mt-6 space-y-5">
        <ProductRail
          title="در کنار این محصول بخرید"
          href="/products?sort=popular"
          products={recommended}
          boxed
          id="cart-recommended-heading"
        />
        {recentProducts.length > 0 ? (
          <ProductRail
            title="بازدیدهای اخیر شما"
            href="/products"
            products={recentProducts}
            boxed
            id="cart-recent-heading"
          />
        ) : (
          <ProductRail
            title="پیشنهادهای ویژه برای شما"
            href="/products?sort=discount"
            products={special}
            boxed
            id="cart-recent-heading"
          />
        )}
      </div>

      {toast ? (
        <output
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs text-white shadow-float"
        >
          <CheckCircleIcon size={16} />
          {toast}
        </output>
      ) : null}
    </div>
  );
}
