"use client";

import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/shared/components/ui/button";
import { CartIcon, CheckIcon } from "@/shared/components/ui/icons";
import { useCart } from "../cart.hooks";

type AddToCartButtonProps = {
  slug: string;
  qty?: number;
  variant?: "primary" | "outline" | "icon";
  label?: string;
  className?: string;
};

export function AddToCartButton({
  slug,
  qty = 1,
  variant = "primary",
  label = "افزودن به سبد خرید",
  className = "",
}: AddToCartButtonProps) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function onClick() {
    add(slug, qty);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={added ? "به سبد خرید اضافه شد" : "افزودن به سبد خرید"}
        className={`grid size-9 place-items-center rounded-lg border border-line bg-white text-primary shadow-sm transition hover:border-primary/40 hover:bg-primary-ghost ${className}`}
      >
        {added ? (
          <CheckIcon size={17} className="text-success" />
        ) : (
          <CartIcon size={17} />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={buttonClass(
        variant === "outline" ? "outline" : "primary",
        "md",
        className,
      )}
      aria-live="polite"
    >
      {added ? <CheckIcon size={18} /> : <CartIcon size={18} />}
      {added ? "به سبد اضافه شد" : label}
    </button>
  );
}
