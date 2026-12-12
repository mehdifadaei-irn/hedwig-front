import type { CategoryId, SortKey } from "./catalog.types";

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  dog: "سگ",
  cat: "گربه",
  bird: "پرندگان",
  fish: "آبزیان",
  "small-pet": "جوندگان",
  care: "مراقبت و بهداشت",
};

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "discount", label: "تخفیف‌دار" },
];
