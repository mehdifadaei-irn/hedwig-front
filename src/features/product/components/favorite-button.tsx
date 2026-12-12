"use client";

import { useEffect, useState } from "react";
import { HeartIcon } from "@/shared/components/ui/icons";

const STORAGE_KEY = "hedwig:favorites:v1";

function readFavorites(): string[] {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

type FavoriteButtonProps = {
  slug: string;
  title: string;
  className?: string;
};

export function FavoriteButton({
  slug,
  title,
  className = "",
}: FavoriteButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readFavorites().includes(slug));
  }, [slug]);

  function toggle() {
    const favorites = readFavorites();
    const next = favorites.includes(slug)
      ? favorites.filter((item) => item !== slug)
      : [...favorites, slug];

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage might be unavailable in private browsing.
    }

    setSaved(next.includes(slug));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={
        saved ? `حذف ${title} از علاقه‌مندی‌ها` : `افزودن ${title} به علاقه‌مندی‌ها`
      }
      className={`grid size-8 place-items-center rounded-full border border-line bg-white/95 text-subtle shadow-sm transition hover:text-sale ${className}`}
    >
      <HeartIcon
        size={16}
        className={saved ? "fill-sale text-sale" : ""}
        aria-hidden="true"
      />
    </button>
  );
}
