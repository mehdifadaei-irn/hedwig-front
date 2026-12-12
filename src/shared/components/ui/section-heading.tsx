import Link from "next/link";
import { ChevronLeftIcon } from "@/shared/components/ui/icons";

type SectionHeadingProps = {
  title: string;
  href?: string;
  linkLabel?: string;
  id?: string;
  className?: string;
};

export function SectionHeading({
  title,
  href,
  linkLabel = "مشاهده همه",
  id,
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-center gap-2">
        <span className="h-5 w-1 rounded-full bg-primary" aria-hidden="true" />
        <h2 id={id} className="text-base font-bold text-ink sm:text-lg">
          {title}
        </h2>
      </div>

      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1 rounded-full bg-surface-mid px-3 py-1.5 text-[11px] font-medium text-muted transition hover:bg-primary-ghost hover:text-primary"
        >
          {linkLabel}
          <ChevronLeftIcon size={14} />
        </Link>
      ) : null}
    </div>
  );
}
