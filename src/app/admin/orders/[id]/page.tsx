import type { Metadata } from "next";

export const instant = false;

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderStatusControl } from "@/components/admin/order-status-control";
import {
  AdminCard,
  AdminPageHeader,
  PriceInline,
  StatusBadge,
} from "@/components/admin/ui";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClipboardIcon,
  CreditCardIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PhoneIcon,
  TruckIcon,
} from "@/components/ui/icons";
import { adminOrders, getAdminOrder } from "@/lib/admin-data";
import { orderStatusFlow, orderStatusMeta } from "@/lib/admin-types";
import { formatNumber, formatPrice } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: `جزئیات سفارش ${id}` };
}

const timelineMeta = [
  { status: "pending", label: "ثبت سفارش", date: "۱۴۰۵/۱۲/۲۰" },
  { status: "processing", label: "در حال پردازش", date: "۱۴۰۵/۱۲/۲۰" },
  { status: "shipped", label: "ارسال شده", date: "۱۴۰۵/۱۲/۲۱" },
  { status: "delivered", label: "تحویل شده", date: "۱۴۰۵/۱۲/۲۲" },
] as const;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getAdminOrder(id);

  if (!order) redirect("/admin/orders");

  const statusIndex = orderStatusFlow.indexOf(order.status);
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );
  const shipping = 199_000;
  const discount = Math.max(subtotal + shipping - order.total, 0);
  const meta = orderStatusMeta[order.status];

  return (
    <>
      <AdminPageHeader
        title={`جزئیات سفارش #${order.id}`}
        description={`ثبت‌شده در ${order.date} ساعت ${order.time}`}
        actions={
          <>
            <Link
              href="/admin/orders"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
            >
              <ArrowRightIcon size={14} />
              بازگشت به سفارش‌ها
            </Link>
            <OrderStatusControl initialStatus={order.status} />
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_330px] xl:items-start">
        <div className="space-y-3">
          <AdminCard className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-ink">وضعیت سفارش</h2>
              <StatusBadge label={meta.label} tone={meta.tone} />
            </div>

            <ol className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {timelineMeta.map((step, index) => {
                const done =
                  statusIndex >= index && order.status !== "cancelled";
                const active =
                  statusIndex === index && order.status !== "cancelled";
                const StepIcon =
                  index === 0
                    ? ClipboardIcon
                    : index === 1
                      ? PackageIcon
                      : index === 2
                        ? TruckIcon
                        : CheckCircleIcon;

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
                        <StepIcon size={17} />
                      </span>
                      <p
                        className={`mt-2 text-[10px] font-semibold ${
                          active || done ? "text-ink" : "text-subtle"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="mt-0.5 text-[9px] text-subtle">
                        {step.date}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {order.status === "cancelled" ? (
              <p className="mt-4 rounded-lg bg-sale-soft px-3 py-2 text-[10px] text-sale">
                این سفارش لغو شده است. در صورت نیاز با مشتری تماس بگیرید.
              </p>
            ) : null}
          </AdminCard>

          <AdminCard className="overflow-hidden">
            <div className="border-b border-line-soft px-4 py-3">
              <h2 className="text-xs font-bold text-ink">اقلام سفارش</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-right text-[11px]">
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
                    <tr key={item.title}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-line-soft bg-white">
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              sizes="44px"
                              className="object-contain p-1"
                            />
                          </span>
                          <p className="line-clamp-2 text-[10px] text-ink">
                            {item.title}
                          </p>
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
                    <dd className="text-sale">
                      - {formatPrice(discount)} تومان
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-4 border-t border-line-soft pt-2">
                  <dt className="font-semibold text-ink">مبلغ کل</dt>
                  <dd className="text-sm font-bold text-primary">
                    <PriceInline value={order.total} /> تومان
                  </dd>
                </div>
              </dl>
            </div>
          </AdminCard>

          {order.note ? (
            <AdminCard className="p-4">
              <h2 className="text-xs font-bold text-ink">یادداشت سفارش</h2>
              <p className="mt-1 text-[10px] leading-5 text-muted">
                {order.note}
              </p>
            </AdminCard>
          ) : null}
        </div>

        <div className="space-y-3">
          <AdminCard className="p-4">
            <h2 className="border-b border-line-soft pb-2 text-xs font-bold text-ink">
              اطلاعات مشتری
            </h2>
            <div className="mt-3 space-y-2.5 text-[10px]">
              <p className="font-semibold text-ink">{order.customer}</p>
              <p className="flex items-center gap-1.5 text-muted">
                <PhoneIcon size={13} className="text-primary" />
                {order.phone}
              </p>
              <p className="flex items-center gap-1.5 text-muted">
                <MailIcon size={13} className="text-primary" />
                {order.email}
              </p>
            </div>
          </AdminCard>

          <AdminCard className="p-4">
            <h2 className="border-b border-line-soft pb-2 text-xs font-bold text-ink">
              آدرس ارسال
            </h2>
            <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-5 text-muted">
              <MapPinIcon size={14} className="mt-0.5 shrink-0 text-primary" />
              {order.address}
            </p>
            <p className="mt-1 text-[9px] text-subtle">
              کد پستی: {order.postalCode}
            </p>
          </AdminCard>

          <AdminCard className="p-4">
            <h2 className="border-b border-line-soft pb-2 text-xs font-bold text-ink">
              پرداخت
            </h2>
            <div className="mt-3 flex items-center justify-between gap-2 text-[10px]">
              <span className="flex items-center gap-1.5 text-muted">
                <CreditCardIcon size={14} className="text-primary" />
                {order.payment}
              </span>
              <span className="font-semibold text-success">پرداخت شده</span>
            </div>
          </AdminCard>

          <AdminCard className="p-4">
            <p className="text-[9px] text-subtle">تعداد سفارش‌های این مشتری</p>
            <p className="mt-1 text-sm font-bold text-ink">
              {formatNumber(
                adminOrders.filter((item) => item.customer === order.customer)
                  .length,
              )}{" "}
              سفارش
            </p>
          </AdminCard>
        </div>
      </div>
    </>
  );
}
