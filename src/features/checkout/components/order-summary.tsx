import type { ReactNode } from "react";
import { ShieldCheckIcon, TruckIcon } from "@/shared/components/ui/icons";
import { formatNumber, formatPrice } from "@/shared/lib/format";

type OrderSummaryProps = {
  count: number;
  oldSubtotal: number;
  subtotal: number;
  savings: number;
  shipping: number;
  discount?: number;
  title?: string;
  note?: string;
  children: ReactNode;
};

export function OrderSummary({
  count,
  oldSubtotal,
  subtotal,
  savings,
  shipping,
  discount = 0,
  title = "جزئیات پرداخت",
  note,
  children,
}: OrderSummaryProps) {
  const total = Math.max(subtotal + shipping - discount, 0);

  return (
    <section
      aria-labelledby="order-summary-heading"
      className="card-surface p-4 sm:p-5"
    >
      <h2
        id="order-summary-heading"
        className="border-b border-line-soft pb-3 text-sm font-bold text-ink"
      >
        {title}
      </h2>

      <dl className="mt-4 space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted">
            مجموع قیمت کالاها ({formatNumber(count)} کالا)
          </dt>
          <dd className="font-medium text-ink">
            {formatPrice(oldSubtotal)} تومان
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted">هزینه پست</dt>
          <dd className="font-medium text-ink">
            {shipping > 0 ? `${formatPrice(shipping)} تومان` : "رایگان"}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg bg-success-soft px-2 py-2">
          <dt className="text-success">سود شما از خرید</dt>
          <dd className="font-semibold text-success">
            {formatPrice(savings)} تومان
          </dd>
        </div>

        {discount > 0 ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-primary-ghost px-2 py-2">
            <dt className="text-primary">تخفیف کد</dt>
            <dd className="font-semibold text-primary">
              {formatPrice(discount)} تومان
            </dd>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2 border-t border-line-soft pt-3 text-sm">
          <dt className="font-semibold text-ink">مجموع سبد خرید</dt>
          <dd className="font-bold text-ink">{formatPrice(total)} تومان</dd>
        </div>
      </dl>

      <div className="mt-4">{children}</div>

      <p className="mt-3 text-center text-[10px] leading-5 text-subtle">
        {note ??
          "مبلغ سفارش هنوز پرداخت نشده و در صورت اتمام موجودی، کالاها از سبد حذف می‌شوند."}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line-soft pt-3">
        <span className="flex items-center gap-1.5 text-[10px] text-muted">
          <ShieldCheckIcon size={16} className="text-primary" />
          پرداخت امن
        </span>
        <span className="flex items-center gap-1.5 text-[10px] text-muted">
          <TruckIcon size={16} className="text-primary" />
          ارسال سریع
        </span>
      </div>
    </section>
  );
}
