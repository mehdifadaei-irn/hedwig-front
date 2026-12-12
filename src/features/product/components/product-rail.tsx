"use client";

import { useRef } from "react";
import type { CatalogProduct } from "@/features/catalog";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/shared/components/ui/icons";
import { SectionHeading } from "@/shared/components/ui/section-heading";
import { ProductCard } from "./product-card";

type ProductRailProps = {
  title: string;
  href?: string;
  linkLabel?: string;
  products: CatalogProduct[];
  boxed?: boolean;
  className?: string;
  id?: string;
  showHeading?: boolean;
};

export function ProductRail({
  title,
  href,
  linkLabel,
  products,
  boxed = false,
  className = "",
  id,
  showHeading = true,
}: ProductRailProps) {
  const railRef = useRef<HTMLDivElement>(null);

  function scroll(direction: "next" | "prev") {
    const rail = railRef.current;
    if (!rail) return;
    const amount = Math.max(rail.clientWidth * 0.75, 260);
    rail.scrollBy({
      left: direction === "next" ? -amount : amount,
      behavior: "smooth",
    });
  }

  return (
    <section
      aria-labelledby={id}
      className={`${boxed ? "card-surface p-4 sm:p-5" : ""} ${className}`}
    >
      <div className="mb-4">
        {showHeading ? (
          <SectionHeading
            title={title}
            href={href}
            linkLabel={linkLabel}
            id={id}
          />
        ) : null}
      </div>

      <div className="relative">
        <div
          ref={railRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 sm:gap-4"
        >
          {products.map((product) => (
            <div
              key={product.slug}
              className="w-[158px] shrink-0 snap-start sm:w-[178px] lg:w-[184px]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scroll("prev")}
          aria-label="محصولات قبلی"
          className="absolute start-0 top-1/2 z-20 hidden size-8 -translate-y-1/2 place-items-center rounded-full border border-line bg-white/95 text-primary shadow-sm transition hover:bg-primary-ghost md:grid"
        >
          <ChevronRightIcon size={16} />
        </button>
        <button
          type="button"
          onClick={() => scroll("next")}
          aria-label="محصولات بعدی"
          className="absolute end-0 top-1/2 z-20 hidden size-8 -translate-y-1/2 place-items-center rounded-full border border-line bg-white/95 text-primary shadow-sm transition hover:bg-primary-ghost md:grid"
        >
          <ChevronLeftIcon size={16} />
        </button>
      </div>
    </section>
  );
}
