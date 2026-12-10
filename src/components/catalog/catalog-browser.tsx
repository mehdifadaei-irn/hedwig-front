"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/product/product-card";
import {
  FilterIcon,
  SearchIcon,
  SlidersIcon,
  XIcon,
} from "@/components/ui/icons";
import type { CatalogProduct, CategoryId } from "@/lib/catalog";
import { formatNumber } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";
import { type CategoryFilter, FilterPanel } from "./filter-panel";
import { SearchParamsSync } from "./search-params-sync";

type SortKey = "popular" | "newest" | "cheapest" | "expensive" | "discount";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "discount", label: "تخفیف‌دار" },
];

const categoryLabels: Record<CategoryId, string> = {
  dog: "سگ",
  cat: "گربه",
  bird: "پرندگان",
  fish: "آبزیان",
  "small-pet": "جوندگان",
  care: "مراقبت و بهداشت",
};

function normalizeCategory(value: string | null): CategoryFilter {
  if (!value) return "all";
  return value in categoryLabels ? (value as CategoryId) : "all";
}

function normalizeSort(value: string | null): SortKey {
  if (
    value === "newest" ||
    value === "cheapest" ||
    value === "expensive" ||
    value === "discount"
  ) {
    return value;
  }
  return "popular";
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim();
}

export function CatalogBrowser({ products }: { products: CatalogProduct[] }) {
  const priceBound = useMemo(() => {
    const highest = Math.max(...products.map((product) => product.oldPrice));
    return Math.ceil(highest / 500_000) * 500_000;
  }, [products]);

  const [category, setCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("popular");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(priceBound);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [readyToSync, setReadyToSync] = useState(false);

  const applyUrlState = useCallback(
    (state: {
      category: string | null;
      q: string | null;
      sort: string | null;
      brand: string | null;
      max: string | null;
      stock: string | null;
    }) => {
      setCategory(normalizeCategory(state.category));
      setQuery(state.q ?? "");
      setSort(normalizeSort(state.sort));
      setSelectedBrands((state.brand ?? "").split(",").filter(Boolean));

      const value = Number(state.max);
      setMaxPrice(
        Number.isFinite(value) && value > 0 && value <= priceBound
          ? value
          : priceBound,
      );
      setOnlyAvailable(state.stock === "1");
      setReadyToSync(true);
    },
    [priceBound],
  );

  useEffect(() => {
    if (!readyToSync) return;

    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    if (sort !== "popular") params.set("sort", sort);
    if (selectedBrands.length) params.set("brand", selectedBrands.join(","));
    if (maxPrice < priceBound) params.set("max", String(maxPrice));
    if (onlyAvailable) params.set("stock", "1");

    const search = params.toString();
    window.history.replaceState(
      null,
      "",
      search
        ? `${window.location.pathname}?${search}`
        : window.location.pathname,
    );
  }, [
    readyToSync,
    category,
    query,
    sort,
    selectedBrands,
    maxPrice,
    priceBound,
    onlyAvailable,
  ]);

  useEffect(() => {
    if (!filtersOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setFiltersOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [filtersOpen]);

  const categoryOptions = useMemo(() => {
    const counts = new Map<CategoryId, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }

    return [
      { value: "all", label: "همه محصولات", count: products.length },
      ...(Object.keys(categoryLabels) as CategoryId[])
        .filter((id) => counts.has(id))
        .map((id) => ({
          value: id,
          label: categoryLabels[id],
          count: counts.get(id) ?? 0,
        })),
    ];
  }, [products]);

  const brandOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
    }

    return [...counts.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ value: name, label: name, count }));
  }, [products]);

  const filtered = useMemo(() => {
    const needle = normalizeText(query);

    const result = products.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (onlyAvailable && product.stock <= 0) return false;
      if (product.price > maxPrice) return false;
      if (selectedBrands.length && !selectedBrands.includes(product.brand)) {
        return false;
      }

      if (!needle) return true;

      const haystack = normalizeText(
        [
          product.title,
          product.shortTitle,
          product.brand,
          product.categoryLabel,
          ...product.tags,
        ].join(" "),
      );

      return haystack.includes(needle);
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "cheapest":
          return a.price - b.price;
        case "expensive":
          return b.price - a.price;
        case "discount":
          return discountPercent(b) - discountPercent(a);
        case "newest":
          return (
            Number(b.badge === "جدید") - Number(a.badge === "جدید") ||
            b.rating - a.rating
          );
        default:
          return b.reviewCount * b.rating - a.reviewCount * a.rating;
      }
    });
  }, [
    products,
    category,
    onlyAvailable,
    maxPrice,
    selectedBrands,
    query,
    sort,
  ]);

  const activeCount =
    Number(category !== "all") +
    Number(query.trim().length > 0) +
    selectedBrands.length +
    Number(maxPrice < priceBound) +
    Number(onlyAvailable);

  function resetFilters() {
    setCategory("all");
    setQuery("");
    setSelectedBrands([]);
    setMaxPrice(priceBound);
    setOnlyAvailable(false);
  }

  function toggleBrand(brand: string) {
    setSelectedBrands((current) =>
      current.includes(brand)
        ? current.filter((item) => item !== brand)
        : [...current, brand],
    );
  }

  const filterProps = {
    category,
    onCategory: setCategory,
    categoryOptions,
    brands: brandOptions,
    selectedBrands,
    onToggleBrand: toggleBrand,
    maxPrice,
    priceBound,
    onMaxPrice: setMaxPrice,
    onlyAvailable,
    onOnlyAvailable: setOnlyAvailable,
    onReset: resetFilters,
    activeCount,
  };

  return (
    <>
      <Suspense fallback={null}>
        <SearchParamsSync onSync={applyUrlState} />
      </Suspense>

      <div className="container-page pb-10 pt-4">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <aside className="hidden w-[240px] shrink-0 lg:block">
            <div className="card-surface sticky top-[152px] p-4">
              <FilterPanel {...filterProps} />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-primary transition hover:border-primary/30 lg:hidden"
                >
                  <FilterIcon size={16} />
                  فیلترها
                  {activeCount > 0 ? (
                    <span className="grid size-4 place-items-center rounded-full bg-primary text-[9px] text-white">
                      {formatNumber(activeCount)}
                    </span>
                  ) : null}
                </button>
                <span className="text-xs text-muted" aria-live="polite">
                  {formatNumber(filtered.length)} کالا
                </span>
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                <span className="hidden shrink-0 items-center gap-1 text-[11px] text-subtle sm:flex">
                  <SlidersIcon size={14} />
                  مرتب‌سازی:
                </span>
                {sortOptions.map((option) => {
                  const active = sort === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSort(option.value)}
                      aria-pressed={active}
                      className={`shrink-0 rounded-md px-2 py-1 text-[11px] transition ${
                        active
                          ? "bg-primary-ghost font-semibold text-primary"
                          : "text-muted hover:bg-surface-mid"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {filtered.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            ) : (
              <div className="card-surface flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-primary-ghost text-primary">
                  <SearchIcon size={26} />
                </span>
                <p className="text-sm font-semibold text-ink">
                  محصولی با این مشخصات پیدا نشد
                </p>
                <p className="max-w-sm text-xs leading-6 text-muted">
                  فیلترها را تغییر دهید یا همه فیلترها را پاک کنید تا همه
                  محصولات نمایش داده شوند.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                >
                  پاک کردن فیلترها
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            aria-label="بستن فیلترها"
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="فیلتر محصولات"
            className="absolute inset-y-0 start-0 w-[86%] max-w-sm overflow-y-auto bg-white p-4 shadow-float"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink">فیلتر محصولات</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="بستن فیلترها"
                className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-surface-mid"
              >
                <XIcon size={20} />
              </button>
            </div>
            <FilterPanel {...filterProps} />
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="mt-6 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white"
            >
              نمایش {formatNumber(filtered.length)} کالا
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
