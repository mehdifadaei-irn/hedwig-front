import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/features/catalog";
import { ChevronLeftIcon } from "@/shared/components/ui/icons";

export function CategoryStrip({ categories }: { categories: Category[] }) {
  return (
    <section aria-labelledby="categories-heading">
      <h2 id="categories-heading" className="sr-only">
        دسته‌بندی حیوانات خانگی
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {categories.map((category, index) => (
          <Link
            key={`${category.id}-${index}`}
            href={category.href}
            className="group relative flex h-28 items-center justify-between gap-1 overflow-hidden rounded-xl border border-line-soft bg-white px-3 py-3 transition hover:border-primary/25 hover:shadow-card sm:h-[120px] sm:px-4"
          >
            <div className="flex min-w-0 flex-col items-start gap-1">
              <span className="text-sm font-bold text-ink sm:text-base">
                {category.title}
              </span>
              <span className="line-clamp-1 text-[10px] text-subtle sm:text-xs">
                {category.subtitle}
              </span>
              <span className="mt-1 inline-flex items-center gap-0.5 whitespace-nowrap rounded-full bg-surface-mid px-1.5 py-0.5 text-[9px] text-muted transition group-hover:bg-primary-ghost group-hover:text-primary sm:px-2 sm:text-[10px]">
                مشاهده همه
                <ChevronLeftIcon size={11} />
              </span>
            </div>

            <span className="relative h-16.5 w-15 shrink-0 transition duration-300 group-hover:-translate-y-0.5 sm:h-[78px] sm:w-[72px] xl:h-[84px] xl:w-[78px]">
              <Image
                src={category.image}
                alt={category.imageAlt}
                fill
                sizes="90px"
                unoptimized
                className="object-contain"
              />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
