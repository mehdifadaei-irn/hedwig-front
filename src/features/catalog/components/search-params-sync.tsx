"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

export type CatalogUrlState = {
  category: string | null;
  q: string | null;
  sort: string | null;
  brand: string | null;
  max: string | null;
  stock: string | null;
};

export function SearchParamsSync({
  onSync,
}: {
  onSync: (state: CatalogUrlState) => void;
}) {
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  useEffect(() => {
    const params = new URLSearchParams(key);
    onSync({
      category: params.get("category"),
      q: params.get("q"),
      sort: params.get("sort"),
      brand: params.get("brand"),
      max: params.get("max"),
      stock: params.get("stock"),
    });
  }, [key, onSync]);

  return null;
}
