"use client";

import { ChevronDownIcon, XIcon } from "@/components/ui/icons";
import type { CategoryId } from "@/lib/catalog";
import { formatNumber, formatPrice } from "@/lib/format";

export type CategoryFilter = CategoryId | "all";

type Option = {
  value: string;
  label: string;
  count: number;
};

type FilterPanelProps = {
  category: CategoryFilter;
  onCategory: (value: CategoryFilter) => void;
  categoryOptions: Option[];
  brands: Option[];
  selectedBrands: string[];
  onToggleBrand: (brand: string) => void;
  maxPrice: number;
  priceBound: number;
  onMaxPrice: (value: number) => void;
  onlyAvailable: boolean;
  onOnlyAvailable: (value: boolean) => void;
  onReset: () => void;
  activeCount: number;
};

export function FilterPanel({
  category,
  onCategory,
  categoryOptions,
  brands,
  selectedBrands,
  onToggleBrand,
  maxPrice,
  priceBound,
  onMaxPrice,
  onlyAvailable,
  onOnlyAvailable,
  onReset,
  activeCount,
}: FilterPanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">فیلترها</h2>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-sale transition hover:bg-sale-soft"
          >
            <XIcon size={12} />
            حذف فیلترها ({formatNumber(activeCount)})
          </button>
        ) : null}
      </div>

      <details open className="group border-t border-line-soft pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-ink [&::-webkit-details-marker]:hidden">
          دسته‌بندی
          <ChevronDownIcon
            size={16}
            className="text-subtle transition group-open:rotate-180"
          />
        </summary>

        <ul className="mt-3 space-y-1">
          {categoryOptions.map((option) => {
            const active = category === option.value;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => onCategory(option.value as CategoryFilter)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs transition ${
                    active
                      ? "bg-primary-ghost font-semibold text-primary"
                      : "text-muted hover:bg-surface-mid hover:text-ink"
                  }`}
                >
                  <span>{option.label}</span>
                  <span className="text-[10px] text-subtle">
                    {formatNumber(option.count)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </details>

      <details open className="group border-t border-line-soft pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-ink [&::-webkit-details-marker]:hidden">
          برند
          <ChevronDownIcon
            size={16}
            className="text-subtle transition group-open:rotate-180"
          />
        </summary>

        <ul className="mt-3 space-y-2">
          {brands.map((brand) => (
            <li key={brand.value}>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-muted">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand.value)}
                    onChange={() => onToggleBrand(brand.value)}
                    className="size-3.5 accent-[var(--color-primary)]"
                  />
                  {brand.label}
                </span>
                <span className="text-[10px] text-subtle">
                  {formatNumber(brand.count)}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </details>

      <details open className="group border-t border-line-soft pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-ink [&::-webkit-details-marker]:hidden">
          محدوده قیمت
          <ChevronDownIcon
            size={16}
            className="text-subtle transition group-open:rotate-180"
          />
        </summary>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between text-[10px] text-subtle">
            <span>از ۰ تومان</span>
            <span>تا {formatPrice(maxPrice)} تومان</span>
          </div>
          <input
            type="range"
            min={0}
            max={priceBound}
            step={100_000}
            value={maxPrice}
            onChange={(event) => onMaxPrice(Number(event.target.value))}
            aria-label="حداکثر قیمت"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-[var(--color-primary)]"
          />
        </div>
      </details>

      <div className="border-t border-line-soft pt-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(event) => onOnlyAvailable(event.target.checked)}
            className="size-3.5 accent-[var(--color-primary)]"
          />
          فقط کالاهای موجود
        </label>
      </div>
    </div>
  );
}
