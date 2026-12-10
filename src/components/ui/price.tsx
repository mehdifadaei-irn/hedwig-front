import type { Product } from "@/lib/catalog";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";

type PriceProps = {
  product: Pick<Product, "price" | "oldPrice">;
  size?: "sm" | "md" | "lg";
  showOldPrice?: boolean;
  className?: string;
};

export function Price({
  product,
  size = "md",
  showOldPrice = true,
  className = "",
}: PriceProps) {
  const discount = discountPercent(product);
  const priceSize =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-lg";
  const oldSize = size === "lg" ? "text-sm" : "text-xs";

  return (
    <div className={`flex items-center justify-between gap-2 ${className}`}>
      <div className="flex min-w-0 flex-col items-start">
        {showOldPrice && discount > 0 ? (
          <span
            className={`relative inline-flex items-center gap-1 text-subtle ${oldSize}`}
          >
            <span className="relative">
              {formatPrice(product.oldPrice)}
              <span className="absolute inset-x-0 top-1/2 h-px bg-subtle/70" />
            </span>
            <span className="text-[10px]">تومان</span>
          </span>
        ) : null}
        <span
          className={`flex items-baseline gap-1 font-bold text-ink ${priceSize}`}
        >
          {formatPrice(product.price)}
          <span className="text-[11px] font-normal text-muted">تومان</span>
        </span>
      </div>

      {discount > 0 ? (
        <span className="inline-flex h-6 shrink-0 items-center rounded-md bg-sale px-2 text-[11px] font-semibold text-white">
          {toPersianDigits(discount)}٪
        </span>
      ) : null}
    </div>
  );
}
