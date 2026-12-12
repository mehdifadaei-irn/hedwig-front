import Link from "next/link";
import { ChevronLeftIcon } from "@/shared/components/ui/icons";
import type { BreadcrumbItem } from "@/shared/lib/seo";

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="مسیر صفحه">
      <ol className="flex flex-wrap items-center gap-1 text-[11px] text-muted">
        {items.map((item, index) => (
          <li key={`${item.name}-${index}`} className="flex items-center gap-1">
            {index > 0 ? (
              <ChevronLeftIcon size={12} className="text-line" />
            ) : null}
            {item.href ? (
              <Link href={item.href} className="transition hover:text-primary">
                {item.name}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink">
                {item.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
