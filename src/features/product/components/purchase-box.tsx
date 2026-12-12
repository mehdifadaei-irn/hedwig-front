"use client";

import { useState } from "react";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
import type { Product } from "@/features/catalog";
import {
  CheckCircleIcon,
  MinusIcon,
  PlusIcon,
  ShareIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "@/shared/components/ui/icons";
import { Price } from "@/shared/components/ui/price";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import { discountPercent } from "@/shared/lib/pricing";
import { FavoriteButton } from "./favorite-button";

type PurchaseProduct = Pick<
  Product,
  "slug" | "shortTitle" | "price" | "oldPrice" | "stock"
>;

export function PurchaseBox({ product }: { product: PurchaseProduct }) {
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const discount = discountPercent(product);
  const savings = product.oldPrice - product.price;

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.shortTitle, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // The user cancelled the share sheet.
    }
  }

  return (
    <div className="card-surface h-fit p-4 lg:sticky lg:top-[152px]">
      <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-3">
        <div className="flex items-center gap-1.5 text-[11px] text-muted">
          <FavoriteButton
            slug={product.slug}
            title={product.shortTitle}
            className="size-8"
          />
          <span>علاقه‌مندی</span>
        </div>

        <button
          type="button"
          onClick={share}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] text-muted transition hover:bg-surface-mid hover:text-primary"
        >
          <ShareIcon size={15} />
          {copied ? "لینک کپی شد" : "اشتراک‌گذاری"}
        </button>
      </div>

      <ul className="mt-3 space-y-2.5">
        {[
          "ضمانت اصالت کالا",
          "ضمانت سلامت کالا",
          "ارسال مستقیم توسط هدویگ",
        ].map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 text-[11px] text-muted"
          >
            <CheckCircleIcon size={16} className="text-success" />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-xl bg-surface p-3">
        <Price product={product} size="lg" />
        {discount > 0 ? (
          <p className="mt-2 text-[11px] text-success">
            سود شما از این خرید: {formatPrice(savings)} تومان
          </p>
        ) : null}
      </div>

      <div className="mt-3 flex items-stretch gap-2">
        <div className="flex h-11 shrink-0 items-center rounded-xl border border-line bg-white">
          <button
            type="button"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            aria-label="کاهش تعداد"
            className="grid size-9 place-items-center text-primary transition hover:bg-primary-ghost"
            disabled={qty <= 1}
          >
            <MinusIcon size={16} />
          </button>
          <span
            className="min-w-7 text-center text-sm font-semibold tabular-nums"
            aria-live="polite"
          >
            {formatNumber(qty)}
          </span>
          <button
            type="button"
            onClick={() =>
              setQty((value) => Math.min(product.stock, value + 1))
            }
            aria-label="افزایش تعداد"
            className="grid size-9 place-items-center text-primary transition hover:bg-primary-ghost"
            disabled={qty >= product.stock}
          >
            <PlusIcon size={16} />
          </button>
        </div>

        <AddToCartButton
          slug={product.slug}
          qty={qty}
          className="h-11 flex-1 px-2 text-xs"
          label="افزودن به سبد"
        />
      </div>

      <div className="mt-3 space-y-1.5 text-[11px] leading-5 text-muted">
        <p className="flex items-center gap-1.5">
          <TruckIcon size={15} className="text-primary" />
          ارسال امروز برای سفارش‌های قبل از ساعت ۱۴:۰۰
        </p>
        <p className="flex items-center gap-1.5">
          <ShieldCheckIcon size={15} className="text-primary" />
          {product.stock > 0
            ? `${formatNumber(product.stock)} عدد در انبار موجود است`
            : "این محصول فعلاً ناموجود است"}
        </p>
      </div>
    </div>
  );
}
