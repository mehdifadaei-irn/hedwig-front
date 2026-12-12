import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
import type { CatalogProduct } from "@/features/catalog";
import { Price } from "@/shared/components/ui/price";
import { FavoriteButton } from "./favorite-button";

const badgeStyles: Record<string, string> = {
  "پیشنهاد ویژه": "bg-sale-soft text-sale",
  جدید: "bg-success-soft text-success",
  پرفروش: "bg-primary-ghost text-primary",
};

type ProductCardProps = {
  product: CatalogProduct;
  className?: string;
  priority?: boolean;
  bare?: boolean;
};

export function ProductCard({
  product,
  className = "",
  priority = false,
  bare = false,
}: ProductCardProps) {
  return (
    <article
      className={`group relative flex h-full flex-col ${
        bare
          ? ""
          : "rounded-xl border border-line bg-white p-2.5 transition hover:border-primary/25 hover:shadow-card"
      } ${className}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
        <Link
          href={`/product/${product.slug}`}
          className="absolute inset-0 z-10"
          aria-label={product.title}
        >
          <span className="sr-only">{product.title}</span>
        </Link>

        <Image
          src={product.images[0].src}
          alt={product.images[0].alt}
          fill
          priority={priority}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
          className="object-contain p-2 transition duration-300 group-hover:scale-[1.035]"
        />

        {product.badge ? (
          <span
            className={`absolute end-1.5 top-1.5 z-20 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              badgeStyles[product.badge] ?? "bg-surface-mid text-muted"
            }`}
          >
            {product.badge}
          </span>
        ) : null}

        <FavoriteButton
          slug={product.slug}
          title={product.shortTitle}
          className="absolute start-1.5 top-1.5 z-20"
        />

        <AddToCartButton
          slug={product.slug}
          variant="icon"
          className="absolute bottom-1.5 start-1.5 z-20 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        />
      </div>

      <Link
        href={`/product/${product.slug}`}
        className="mt-2.5 line-clamp-2 min-h-10 text-xs leading-5 text-ink transition hover:text-primary"
      >
        {product.title}
      </Link>

      <div className="mt-auto pt-2">
        <Price product={product} size="sm" />
      </div>
    </article>
  );
}
