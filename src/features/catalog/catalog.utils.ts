import { CATEGORY_LABELS } from "./catalog.constants";
import type { CategoryFilter, CategoryId, SortKey } from "./catalog.types";

export function normalizeCategory(value: string | null): CategoryFilter {
  if (!value) return "all";
  return value in CATEGORY_LABELS ? (value as CategoryId) : "all";
}

export function normalizeSort(value: string | null): SortKey {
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

export function normalizeText(value: string) {
  return value
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim();
}
