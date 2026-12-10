import type { ReactNode } from "react";

export function AccountPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-[10px] text-subtle">حساب کاربری</p>
        <h1 className="text-xl font-bold text-ink">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-[11px] leading-6 text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
