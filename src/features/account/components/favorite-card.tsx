"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeFavoriteAction } from "@/features/account/account.actions";
import type { AccountFavorite } from "@/features/account/account.types";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
import { HeartIcon, TrashIcon } from "@/shared/components/ui/icons";
import { Price } from "@/shared/components/ui/price";

export function FavoriteCard({
  favorite,
  removable = true,
}: {
  favorite: AccountFavorite;
  removable?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState("");

  if (removed) return null;

  function remove() {
    startTransition(async () => {
      const result = await removeFavoriteAction(favorite.slug);
      if (result.ok) {
        setRemoved(true);
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-line bg-white p-2.5 transition hover:border-primary/25 hover:shadow-card">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
        <Link
          href={`/product/${favorite.slug}`}
          className="absolute inset-0 z-10"
          aria-label={favorite.title}
        >
          <span className="sr-only">{favorite.title}</span>
        </Link>
        <Image
          src={favorite.image}
          alt={favorite.title}
          fill
          sizes="(max-width: 640px) 45vw, 220px"
          className="object-contain p-2 transition duration-300 group-hover:scale-[1.035]"
        />
        {removable ? (
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            aria-label={`حذف ${favorite.title} از علاقه‌مندی‌ها`}
            className="absolute start-1.5 top-1.5 z-20 grid size-8 place-items-center rounded-full border border-line bg-white/95 text-sale shadow-sm transition hover:bg-sale-soft disabled:opacity-50"
          >
            <HeartIcon size={16} className="fill-sale" />
          </button>
        ) : (
          <span className="absolute start-1.5 top-1.5 z-20 grid size-8 place-items-center rounded-full border border-line bg-white/95 text-sale shadow-sm">
            <HeartIcon size={16} className="fill-sale" />
          </span>
        )}
      </div>

      <Link
        href={`/product/${favorite.slug}`}
        className="mt-2.5 line-clamp-2 min-h-10 text-xs leading-5 text-ink transition hover:text-primary"
      >
        {favorite.title}
      </Link>

      <div className="mt-auto pt-2">
        <Price product={favorite} size="sm" />
      </div>

      <div className="mt-2 flex items-center gap-1.5">
        <AddToCartButton
          slug={favorite.slug}
          label="افزودن به سبد"
          variant="outline"
          className="h-8 flex-1 px-2 text-[10px]"
        />
        {removable ? (
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            aria-label="حذف از علاقه‌مندی‌ها"
            className="grid size-8 shrink-0 place-items-center rounded-lg border border-line text-muted transition hover:border-sale/30 hover:bg-sale-soft hover:text-sale disabled:opacity-50"
          >
            <TrashIcon size={14} />
          </button>
        ) : null}
      </div>

      {error ? <p className="mt-1 text-[9px] text-sale">{error}</p> : null}
    </article>
  );
}
