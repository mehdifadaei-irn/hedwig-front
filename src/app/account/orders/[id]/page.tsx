import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountStatusBadge } from "@/components/account/account-status-badge";
import { AccountPageHeader } from "@/components/account/page-header";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClipboardIcon,
  CreditCardIcon,
  MapPinIcon,
  PackageIcon,
  TruckIcon,
} from "@/components/ui/icons";
import { accountService } from "@/lib/account-service";
import { accountOrderFlow, accountOrderStatusMeta } from "@/lib/account-types";
import { formatNumber, formatPrice } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: `جزئیات سفارش ${id}` };
}

const timeline = [
  { status: "pending", label: "ثبت سفارش", icon: ClipboardIcon },
  { status: "processing", label: "در حال پردازش", icon: PackageIcon },
  { status: "shipped", label: "ارسال شده", icon: TruckIcon },
  { status: "delivered", label: "تحویل شده", icon: CheckCircleIcon },
] as const;

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await accountService.getOrder(id);

  if (!order) redirect("/account/orders");

  const meta = accountOrderStatusMeta[order.status];
  const statusIndex = accountOrderFlow.indexOf(order.status);
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );
  const shipping = 199_000;
  const discount = Math.max(subtotal + shipping - order.total, 0);

  return (
    <>
      <AccountPageHeader
        title={`جزئیات سفارش #${order.id}`}
        description={`ثبت‌شده در ${order.date} ساعت ${order.time}`}
        actions={
          <Link
            href="/account/orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
          >
            <ArrowRightIcon size={14} />
            بازگشت به سفارش‌ها
          </Link>
        }
      />

      <div className="space-y-3">
        <section className="card-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-ink">وضعیت سفارش</h2>
            <AccountStatusBadge label={meta.label} tone={meta.tone} />
          </div>

          <ol className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {timeline.map((step, index) => {
              const Icon = step.icon;
              const done = statusIndex >= index && order.status !== "cancelled";
              const active =
                statusIndex === index && order.status !== "cancelled";
              return (
                <li key={step.status} className="relative">
                  {index > 0 ? (
                    <span
                      aria-hidden="true"
                      className={`absolute end-1/2 top-4 h-px w-full ${
                        done ? "bg-primary" : "bg-line"
                      }`}
                    />
                  ) : null}
                  <div className="flex flex-col items-center text-center">
                    <span
                      className={`grid size-9 place-items-center rounded-full border-2 bg-white ${
                        done
                          ? "border-primary text-primary"
                          : "border-line text-subtle"
                      }`}
                    >
                      <Icon size={17} />
                    </span>
                    <p
                      className={`mt-2 text-[10px] font-semibold ${
                        active || done ? "text-ink" : "text-subtle"
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="mt-0.5 text-[9px] text-subtle">
                      {index === 0 ? order.date : "—"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="card-surface overflow-hidden">
          <div className="border-b border-line-soft px-4 py-3">
            <h2 className="text-xs font-bold text-ink">اقلام سفارش</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-right text-[11px]">
              <thead className="bg-surface text-[10px] text-muted">
                <tr>
                  <th className="px-4 py-2 font-medium">محصول</th>
                  <th className="px-3 py-2 font-medium">قیمت واحد</th>
                  <th className="px-3 py-2 font-medium">تعداد</th>
                  <th className="px-3 py-2 font-medium">جمع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {order.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line-soft bg-white">
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="48px"
                            className="object-contain p-1"
                          />
                        </span>
                        <Link
                          href={`/product/${item.slug}`}
                          className="line-clamp-2 text-[10px] text-ink transition hover:text-primary"
                        >
                          {item.title}
                        </Link>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted">
                      {formatPrice(item.price)}
                    </td>
                    <td className="px-3 py-3 text-muted">
                      {formatNumber(item.qty)}
                    </td>
                    <td className="px-3 py-3 font-semibold text-ink">
                      {formatPrice(item.price * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-line-soft px-4 py-3">
            <dl className="ms-auto max-w-xs space-y-2 text-[11px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">جمع کالاها</dt>
                <dd className="text-ink">{formatPrice(subtotal)} تومان</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">هزینه ارسال</dt>
                <dd className="text-ink">{formatPrice(shipping)} تومان</dd>
              </div>
              {discount > 0 ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted">تخفیف سفارش</dt>
                  <dd className="text-sale">- {formatPrice(discount)} تومان</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4 border-t border-line-soft pt-2">
                <dt className="font-semibold text-ink">مبلغ کل</dt>
                <dd className="text-sm font-bold text-primary">
                  {formatPrice(order.total)} تومان
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          <section className="card-surface p-4">
            <h2 className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <MapPinIcon size={15} className="text-primary" />
              آدرس تحویل
            </h2>
            <p className="mt-2 text-[10px] leading-5 text-muted">
              {order.address}
            </p>
          </section>
          <section className="card-surface p-4">
            <h2 className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <CreditCardIcon size={15} className="text-primary" />
              پرداخت
            </h2>
            <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
              <span className="text-muted">{order.payment}</span>
              <span className="font-medium text-success">پرداخت شده</span>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
