import Link from "next/link";
import type { CatalogProduct } from "@/features/catalog";
import { ProductRail } from "@/features/product/components/product-rail";
import { Countdown } from "./countdown";

export function SpecialOfferBox({ products }: { products: CatalogProduct[] }) {
  return (
    <section
      aria-labelledby="special-offer-heading"
      className="relative overflow-hidden rounded-2xl bg-primary p-4 text-white sm:p-5"
    >
      <div
        className="pointer-events-none absolute -start-16 -top-20 size-56 rounded-full bg-white/5 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 end-1/4 size-56 rounded-full bg-accent/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 pb-4 lg:w-[160px] lg:flex-col lg:justify-center lg:border-b-0 lg:border-e lg:pb-0 lg:pe-4 lg:text-center">
          <h2
            id="special-offer-heading"
            className="text-2xl font-bold leading-9 text-white"
          >
            پیشنهاد
            <br />
            شگفت‌انگیز
          </h2>

          <Countdown />

          <Link
            href="/products?sort=discount"
            className="inline-flex h-8 shrink-0 items-center rounded-full bg-white px-4 text-[11px] font-bold text-primary transition hover:bg-primary-ghost"
          >
            مشاهده همه
          </Link>
        </div>

        <div className="min-w-0 flex-1">
          <ProductRail
            title="پیشنهاد شگفت‌انگیز"
            products={products}
            href="/products?sort=discount"
            showHeading={false}
          />
        </div>
      </div>
    </section>
  );
}
