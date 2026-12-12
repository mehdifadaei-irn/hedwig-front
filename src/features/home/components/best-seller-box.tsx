import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
import type { CatalogProduct } from "@/features/catalog";
import { Price } from "@/shared/components/ui/price";
import { SectionHeading } from "@/shared/components/ui/section-heading";

export function BestSellerBox({ products }: { products: CatalogProduct[] }) {
  return (
    <section
      aria-labelledby="best-sellers-heading"
      className="card-surface p-4 sm:p-5"
    >
      <div className="mb-4">
        <SectionHeading
          title="کالاهای پر فروش"
          href="/products?sort=popular"
          id="best-sellers-heading"
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <div
            key={product.slug}
            className="flex items-center gap-2.5 rounded-lg border border-line-soft bg-white p-2 transition hover:border-primary/20"
          >
            <Link
              href={`/product/${product.slug}`}
              className="relative size-[76px] shrink-0 overflow-hidden rounded-md bg-white"
              aria-label={product.title}
            >
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt}
                fill
                sizes="76px"
                className="object-contain p-1"
              />
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                href={`/product/${product.slug}`}
                className="line-clamp-2 text-[11px] leading-5 text-ink transition hover:text-primary"
              >
                {product.title}
              </Link>
              <Price
                product={product}
                size="sm"
                showOldPrice={false}
                className="mt-1"
              />
            </div>

            <AddToCartButton
              slug={product.slug}
              variant="icon"
              className="size-8 shrink-0"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
