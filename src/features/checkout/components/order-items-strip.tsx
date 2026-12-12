"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { CartItem } from "@/features/cart/cart.types";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/shared/components/ui/icons";
import { formatNumber } from "@/shared/lib/format";

type OrderItemsStripProps = {
  items: CartItem[];
  title?: string;
};

export function OrderItemsStrip({
  items,
  title = "اقلام سبد خرید",
}: OrderItemsStripProps) {
  const railRef = useRef<HTMLDivElement>(null);

  function scroll(direction: "next" | "prev") {
    const rail = railRef.current;
    if (!rail) return;
    const amount = Math.max(rail.clientWidth * 0.7, 220);
    rail.scrollBy({
      left: direction === "next" ? -amount : amount,
      behavior: "smooth",
    });
  }

  return (
    <section className="card-surface min-w-0 p-4 sm:p-5" aria-label={title}>
      <h2 className="border-b border-line-soft pb-3 text-sm font-bold text-ink">
        {title}
      </h2>

      <div className="relative mt-4 min-w-0">
        <div
          ref={railRef}
          className="no-scrollbar flex w-full min-w-0 gap-3 overflow-x-auto pb-1"
        >
          {items.map(({ product, qty }) => (
            <Link
              key={product.slug}
              href={`/product/${product.slug}`}
              className="w-[92px] shrink-0 text-center"
            >
              <span className="relative block aspect-square overflow-hidden rounded-lg bg-white">
                <Image
                  src={product.images[0].src}
                  alt={product.images[0].alt}
                  fill
                  sizes="92px"
                  className="object-contain p-1.5"
                />
              </span>
              <span className="mt-1.5 line-clamp-2 min-h-8 text-[9px] leading-4 text-muted">
                {product.shortTitle}
              </span>
              <span className="mt-0.5 block text-[9px] text-subtle">
                {formatNumber(qty)} عدد
              </span>
            </Link>
          ))}
        </div>

        {items.length > 4 ? (
          <>
            <button
              type="button"
              onClick={() => scroll("prev")}
              aria-label="اقلام قبلی"
              className="absolute start-0 top-10 grid size-7 place-items-center rounded-full border border-line bg-white/95 text-primary shadow-sm"
            >
              <ChevronRightIcon size={14} />
            </button>
            <button
              type="button"
              onClick={() => scroll("next")}
              aria-label="اقلام بعدی"
              className="absolute end-0 top-10 grid size-7 place-items-center rounded-full border border-line bg-white/95 text-primary shadow-sm"
            >
              <ChevronLeftIcon size={14} />
            </button>
          </>
        ) : null}
      </div>
    </section>
  );
}
