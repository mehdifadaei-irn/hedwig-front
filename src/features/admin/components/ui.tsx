import type { ReactNode } from "react";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import type { StatusTone } from "../admin.types";

const toneClasses: Record<StatusTone, string> = {
  warning: "bg-[#fff4d6] text-[#946200] border-[#f5d98a]",
  info: "bg-[#e8f1ff] text-[#1d53b0] border-[#c5d9ff]",
  primary: "bg-primary-ghost text-primary border-[#c9d5ff]",
  success: "bg-success-soft text-success border-[#b7ecc9]",
  danger: "bg-sale-soft text-sale border-[#ffc9c2]",
  neutral: "bg-surface-mid text-muted border-line",
};

const dotClasses: Record<StatusTone, string> = {
  warning: "bg-[#d99a00]",
  info: "bg-[#1d53b0]",
  primary: "bg-primary",
  success: "bg-success",
  danger: "bg-sale",
  neutral: "bg-subtle",
};

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: StatusTone;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${toneClasses[tone]}`}
    >
      <span className={`size-1.5 rounded-full ${dotClasses[tone]}`} />
      {label}
    </span>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
  eyebrow = "پنل مدیریت",
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-[10px] text-subtle">{eyebrow}</p>
        <h1 className="text-xl font-bold text-ink">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-[11px] leading-5 text-muted">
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

export function AdminCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon: ReactNode;
  tone?: "primary" | "success" | "warning" | "info";
}) {
  const toneMap = {
    primary: "bg-primary-ghost text-primary",
    success: "bg-success-soft text-success",
    warning: "bg-[#fff4d6] text-[#946200]",
    info: "bg-[#e8f1ff] text-[#1d53b0]",
  };

  return (
    <AdminCard className="flex items-center gap-3 p-4">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl ${toneMap[tone]}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] text-muted">{label}</p>
        <p className="mt-0.5 text-xl font-bold text-ink">
          {typeof value === "number" ? formatNumber(value) : value}
        </p>
        {hint ? <p className="mt-0.5 text-[9px] text-subtle">{hint}</p> : null}
      </div>
    </AdminCard>
  );
}

export function AdminPagination({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-line-soft px-4 py-3">
      <p className="text-[10px] text-subtle">
        نمایش {formatNumber(current)} از {formatNumber(total)} مورد
      </p>
      <div className="flex items-center gap-1">
        {[
          { key: "prev", label: "قبلی" },
          { key: "one", label: "۱" },
          { key: "two", label: "۲" },
          { key: "three", label: "۳" },
          { key: "next", label: "بعدی" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            className={`grid h-7 min-w-7 place-items-center rounded-md px-1.5 text-[10px] transition ${
              item.key === "one"
                ? "bg-primary text-white"
                : "border border-line text-muted hover:bg-surface-mid"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PriceInline({ value }: { value: number }) {
  return <span className="font-semibold text-ink">{formatPrice(value)}</span>;
}

export function TableScroll({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}
