"use client";

import Link from "next/link";
import { CartIcon } from "@/shared/components/ui/icons";
import { formatNumber } from "@/shared/lib/format";
import { useCart } from "../cart.hooks";

export function CartButton() {
  const { count, ready } = useCart();

  return (
    <Link
      href="/cart"
      aria-label={ready ? `سبد خرید، ${formatNumber(count)} کالا` : "سبد خرید"}
      className="relative grid size-10 place-items-center rounded-xl text-primary transition hover:bg-primary-ghost"
    >
      <CartIcon size={26} />
      {ready && count > 0 ? (
        <span className="absolute -top-0.5 -start-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-5 text-white">
          {formatNumber(count)}
        </span>
      ) : null}
    </Link>
  );
}
