"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  AdminCard,
  AdminPageHeader,
  StatusBadge,
} from "@/features/admin/components/ui";
import {
  CheckIcon,
  SearchIcon,
  StarIcon,
  TrashIcon,
  XIcon,
} from "@/shared/components/ui/icons";
import { formatNumber } from "@/shared/lib/format";
import { reviewStatusMeta } from "../admin.constants";
import type { AdminReview, AdminReviewStatus } from "../admin.types";

const tabs: { value: "all" | AdminReviewStatus; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "pending", label: "در انتظار تأیید" },
  { value: "approved", label: "تأیید شده" },
  { value: "rejected", label: "رد شده" },
];

export function ReviewsManager({ reviews }: { reviews: AdminReview[] }) {
  const [rows, setRows] = useState(reviews);
  const [status, setStatus] = useState<"all" | AdminReviewStatus>("all");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((review) => {
      if (status !== "all" && review.status !== status) return false;
      if (!needle) return true;
      return `${review.author} ${review.product} ${review.body}`
        .toLowerCase()
        .includes(needle);
    });
  }, [rows, query, status]);

  function updateStatus(id: string, next: AdminReviewStatus) {
    setRows((current) =>
      current.map((review) =>
        review.id === id ? { ...review, status: next } : review,
      ),
    );
    setToast(next === "approved" ? "نظر تأیید شد" : "نظر رد شد");
  }

  function remove(id: string) {
    setRows((current) => current.filter((review) => review.id !== id));
    setToast("نظر حذف شد");
  }

  return (
    <>
      <AdminPageHeader
        title="مدیریت نظرات"
        description="نظرات کاربران را بررسی، تأیید یا رد کنید."
        actions={
          <span className="rounded-lg bg-white px-3 py-2 text-[10px] text-subtle">
            {formatNumber(
              rows.filter((review) => review.status === "pending").length,
            )}{" "}
            نظر در انتظار
          </span>
        }
      />

      <AdminCard className="mb-3 flex flex-wrap items-center gap-2 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const active = status === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatus(tab.value)}
                className={`h-8 rounded-lg px-3 text-[10px] transition ${
                  active
                    ? "bg-primary font-semibold text-white"
                    : "bg-surface text-muted hover:bg-surface-mid"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="relative ms-auto w-full max-w-xs">
          <SearchIcon
            size={15}
            className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-subtle"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجوی نظر..."
            className="h-9 w-full rounded-lg border border-line bg-surface pe-9 ps-3 text-[11px] outline-none focus:border-primary/40 focus:bg-white"
          />
        </div>
      </AdminCard>

      <div className="space-y-3">
        {filtered.map((review) => {
          const meta = reviewStatusMeta[review.status];
          return (
            <AdminCard key={review.id} className="p-4">
              <div className="flex flex-wrap items-start gap-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-line-soft bg-white">
                  <Image
                    src={review.productImage}
                    alt={review.product}
                    fill
                    sizes="56px"
                    className="object-contain p-1"
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold text-ink">
                      {review.author}
                    </p>
                    <span className="text-[9px] text-subtle">
                      {review.date}
                    </span>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </div>
                  <p className="mt-1 text-[10px] text-subtle">
                    {review.product}
                  </p>
                  <div className="mt-1 flex items-center gap-0.5 text-accent">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <StarIcon
                        key={star}
                        size={12}
                        filled={star < review.rating}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] leading-6 text-muted">
                    {review.body}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateStatus(review.id, "approved")}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-success-soft px-2.5 text-[10px] font-medium text-success"
                  >
                    <CheckIcon size={12} />
                    تأیید
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(review.id, "rejected")}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-sale-soft px-2.5 text-[10px] font-medium text-sale"
                  >
                    <XIcon size={12} />
                    رد
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(review.id)}
                    aria-label="حذف نظر"
                    className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-sale-soft hover:text-sale"
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              </div>
            </AdminCard>
          );
        })}

        {filtered.length === 0 ? (
          <AdminCard className="px-4 py-12 text-center text-[11px] text-muted">
            نظری با این مشخصات پیدا نشد.
          </AdminCard>
        ) : null}
      </div>

      {toast ? (
        <output
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-xs text-white shadow-float"
        >
          {toast}
        </output>
      ) : null}
    </>
  );
}
