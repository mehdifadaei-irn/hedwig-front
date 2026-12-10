import type { Metadata } from "next";
import Link from "next/link";
import {
  AdminCard,
  AdminPageHeader,
  StatCard,
  StatusBadge,
} from "@/components/admin/ui";
import {
  CheckIcon,
  ClipboardIcon,
  EyeIcon,
  PackageIcon,
  SendIcon,
  StarIcon,
  TrashIcon,
  UsersIcon,
  WalletIcon,
  XIcon,
} from "@/components/ui/icons";
import { adminOrders, adminReviews, adminStats } from "@/lib/admin-data";
import { orderStatusMeta } from "@/lib/admin-types";
import { formatNumber, formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "داشبورد",
};

export default function AdminDashboardPage() {
  const recentReviews = adminReviews.slice(0, 2);
  const pendingReviews = adminStats.pendingReviews;

  return (
    <>
      <AdminPageHeader
        title="داشبورد"
        description="خلاصه وضعیت فروشگاه، سفارش‌های جدید و نظرات در انتظار بررسی."
        actions={
          <Link
            href="/admin/orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-[11px] font-semibold text-white transition hover:bg-primary-hover"
          >
            <ClipboardIcon size={15} />
            مدیریت سفارش‌ها
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="کل محصولات"
          value={adminStats.products}
          hint="۱۲ محصول در این ماه اضافه شده"
          icon={<PackageIcon size={21} />}
          tone="primary"
        />
        <StatCard
          label="کل سفارش‌ها"
          value={adminStats.orders}
          hint="۳ سفارش در انتظار بررسی"
          icon={<ClipboardIcon size={21} />}
          tone="info"
        />
        <StatCard
          label="مشتریان"
          value={adminStats.customers}
          hint="۸ مشتری جدید این هفته"
          icon={<UsersIcon size={21} />}
          tone="success"
        />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <AdminCard className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-ink">سفارش‌های جدید</h2>
              <p className="mt-0.5 text-[10px] text-subtle">
                آخرین سفارش‌های ثبت‌شده در فروشگاه
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-[10px] font-medium text-primary hover:underline"
            >
              مشاهده همه
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-right text-[11px]">
              <thead className="bg-surface text-[10px] text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">کد سفارش</th>
                  <th className="px-3 py-2.5 font-medium">مشتری</th>
                  <th className="px-3 py-2.5 font-medium">تاریخ سفارش</th>
                  <th className="px-3 py-2.5 font-medium">مبلغ کل</th>
                  <th className="px-3 py-2.5 font-medium">وضعیت</th>
                  <th className="px-4 py-2.5 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {adminOrders.slice(0, 6).map((order) => {
                  const status = orderStatusMeta[order.status];
                  return (
                    <tr
                      key={order.id}
                      className="transition hover:bg-surface/60"
                    >
                      <td className="px-4 py-2.5 font-semibold text-ink">
                        #{order.id}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-ink">{order.customer}</p>
                        <p className="mt-0.5 text-[9px] text-subtle">
                          {order.phone}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-muted">
                        {order.date}
                        <span className="ms-1 text-[9px] text-subtle">
                          {order.time}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="font-semibold text-ink">
                          {formatPrice(order.total)}
                        </span>
                        <span className="ms-1 text-[9px] text-subtle">
                          تومان
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge label={status.label} tone={status.tone} />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            aria-label={`مشاهده سفارش ${order.id}`}
                            className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-primary-ghost hover:text-primary"
                          >
                            <EyeIcon size={15} />
                          </Link>
                          <button
                            type="button"
                            aria-label="حذف سفارش"
                            className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-sale-soft hover:text-sale"
                          >
                            <TrashIcon size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminCard>

        <div className="space-y-3">
          <AdminCard className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-ink">نظرات در انتظار</h2>
              <span className="grid size-6 place-items-center rounded-full bg-[#fff4d6] text-[10px] font-bold text-[#946200]">
                {formatNumber(pendingReviews)}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {recentReviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-lg border border-line-soft p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-ink">
                      {review.author}
                    </p>
                    <span className="text-[9px] text-subtle">
                      {review.date}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[10px] text-subtle">
                    {review.product}
                  </p>
                  <div className="mt-1 flex items-center gap-0.5 text-accent">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <StarIcon
                        key={star}
                        size={11}
                        filled={star < review.rating}
                      />
                    ))}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-muted">
                    {review.body}
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    <Link
                      href="/admin/reviews"
                      className="inline-flex h-7 items-center gap-1 rounded-md bg-success-soft px-2 text-[9px] font-medium text-success"
                    >
                      <CheckIcon size={11} />
                      تأیید
                    </Link>
                    <Link
                      href="/admin/reviews"
                      className="inline-flex h-7 items-center gap-1 rounded-md bg-sale-soft px-2 text-[9px] font-medium text-sale"
                    >
                      <XIcon size={11} />
                      رد
                    </Link>
                    <Link
                      href="/admin/reviews"
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-line px-2 text-[9px] text-muted"
                    >
                      <SendIcon size={11} />
                      پاسخ
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/admin/reviews"
              className="mt-3 block text-center text-[10px] font-medium text-primary hover:underline"
            >
              مشاهده همه نظرات
            </Link>
          </AdminCard>

          <AdminCard className="p-4">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-primary-ghost text-primary">
                <WalletIcon size={18} />
              </span>
              <div>
                <p className="text-[10px] text-muted">درآمد این ماه</p>
                <p className="text-sm font-bold text-ink">
                  {formatPrice(adminStats.revenue)}{" "}
                  <span className="text-[9px] font-normal text-subtle">
                    تومان
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line-soft">
              <div className="h-full w-[68%] rounded-full bg-primary" />
            </div>
            <p className="mt-1 text-[9px] text-subtle">۶۸٪ از هدف ماهانه</p>
          </AdminCard>
        </div>
      </div>

      <div className="mt-3">
        <AdminCard className="p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">نظرات جدید</h2>
            <Link
              href="/admin/reviews"
              className="text-[10px] font-medium text-primary hover:underline"
            >
              مشاهده همه
            </Link>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {adminReviews.slice(0, 2).map((review) => (
              <div key={review.id} className="rounded-lg bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-ink">
                    {review.author}
                  </p>
                  <span className="text-[9px] text-subtle">{review.date}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-[10px] text-subtle">
                  {review.product}
                </p>
                <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-muted">
                  {review.body}
                </p>
                <div className="mt-2 flex items-center gap-1">
                  <Link
                    href="/admin/reviews"
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-success-soft px-2 text-[9px] font-medium text-success"
                  >
                    <CheckIcon size={11} />
                    تأیید و انتشار
                  </Link>
                  <Link
                    href="/admin/reviews"
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-line px-2 text-[9px] text-muted"
                  >
                    <SendIcon size={11} />
                    پاسخ
                  </Link>
                  <Link
                    href="/admin/reviews"
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-sale-soft px-2 text-[9px] font-medium text-sale"
                  >
                    <TrashIcon size={11} />
                    حذف
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </>
  );
}
