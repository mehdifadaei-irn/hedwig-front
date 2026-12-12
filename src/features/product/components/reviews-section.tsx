"use client";

import { useState } from "react";
import type { ProductReview } from "@/features/catalog";
import {
  CheckCircleIcon,
  StarIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "@/shared/components/ui/icons";
import { StarRating } from "@/shared/components/ui/star-rating";
import { formatNumber, formatRating } from "@/shared/lib/format";

const distribution = [
  { stars: 5, percent: 72 },
  { stars: 4, percent: 19 },
  { stars: 3, percent: 6 },
  { stars: 2, percent: 2 },
  { stars: 1, percent: 1 },
];

type ReviewsSectionProps = {
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
};

export function ReviewsSection({
  rating,
  reviewCount,
  reviews,
}: ReviewsSectionProps) {
  const [liked, setLiked] = useState<Record<number, boolean>>({});
  const [disliked, setDisliked] = useState<Record<number, boolean>>({});
  const [formOpen, setFormOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormOpen(false);
    event.currentTarget.reset();
  }

  return (
    <section id="reviews" className="scroll-mt-32">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft pb-3">
        <h2 className="text-base font-bold text-ink">
          نظرات کاربران
          <span className="ms-2 text-xs font-normal text-subtle">
            ({formatNumber(reviewCount)} دیدگاه)
          </span>
        </h2>

        <button
          type="button"
          onClick={() => {
            setFormOpen((value) => !value);
            setSubmitted(false);
          }}
          className="rounded-lg border border-primary/35 px-3 py-1.5 text-[11px] font-semibold text-primary transition hover:bg-primary-ghost"
          aria-expanded={formOpen}
          aria-controls="review-form"
        >
          ثبت دیدگاه
        </button>
      </div>

      <div className="mx-auto mt-4 grid max-w-3xl items-center gap-4 rounded-xl bg-surface p-4 sm:grid-cols-[170px_1fr]">
        <div className="text-center">
          <p className="text-4xl font-bold text-ink">{formatRating(rating)}</p>
          <StarRating
            rating={rating}
            size={16}
            className="mt-1 justify-center"
          />
          <p className="mt-1 text-[11px] text-muted">
            از {formatNumber(reviewCount)} دیدگاه
          </p>
        </div>

        <div className="space-y-2">
          {distribution.map((row) => (
            <div key={row.stars} className="flex items-center gap-2">
              <span className="flex w-9 items-center gap-1 text-[11px] text-muted">
                {formatNumber(row.stars)}
                <StarIcon size={11} className="text-accent" />
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-soft">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${row.percent}%` }}
                />
              </div>
              <span className="w-8 text-end text-[10px] text-subtle">
                {formatNumber(row.percent)}٪
              </span>
            </div>
          ))}
        </div>
      </div>

      {submitted ? (
        <p className="mt-4 flex items-center gap-2 rounded-lg bg-success-soft px-3 py-2 text-xs text-success">
          <CheckCircleIcon size={16} />
          دیدگاه شما ثبت شد و پس از تأیید نمایش داده می‌شود.
        </p>
      ) : null}

      {formOpen ? (
        <form
          id="review-form"
          onSubmit={submitReview}
          className="mt-4 grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-2"
        >
          <div>
            <label
              htmlFor="review-name"
              className="mb-1 block text-[11px] text-muted"
            >
              نام شما
            </label>
            <input
              id="review-name"
              name="name"
              required
              className="h-10 w-full rounded-lg border border-line px-3 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <div>
            <label
              htmlFor="review-email"
              className="mb-1 block text-[11px] text-muted"
            >
              ایمیل (اختیاری)
            </label>
            <input
              id="review-email"
              name="email"
              type="email"
              dir="ltr"
              className="h-10 w-full rounded-lg border border-line px-3 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <div>
            <label
              htmlFor="review-rating"
              className="mb-1 block text-[11px] text-muted"
            >
              امتیاز
            </label>
            <select
              id="review-rating"
              name="rating"
              className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs outline-none"
            >
              <option value="5">۵ ستاره - عالی</option>
              <option value="4">۴ ستاره - خوب</option>
              <option value="3">۳ ستاره - متوسط</option>
              <option value="2">۲ ستاره - ضعیف</option>
              <option value="1">۱ ستاره - بد</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="review-body"
              className="mb-1 block text-[11px] text-muted"
            >
              متن دیدگاه
            </label>
            <textarea
              id="review-body"
              name="body"
              required
              rows={4}
              className="w-full rounded-lg border border-line px-3 py-2 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-lg bg-primary px-5 text-xs font-semibold text-white transition hover:bg-primary-hover sm:justify-self-start"
          >
            ثبت دیدگاه
          </button>
        </form>
      ) : null}

      <ul className="mt-4 divide-y divide-line-soft">
        {reviews.map((review, index) => {
          const isLiked = liked[index] ?? false;
          const isDisliked = disliked[index] ?? false;

          return (
            <li key={`${review.author}-${index}`} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-full bg-primary-ghost text-[10px] font-bold text-primary">
                    {review.author.slice(0, 1)}
                  </span>
                  <span className="text-xs font-semibold text-ink">
                    {review.author}
                  </span>
                </div>
                <span className="text-[10px] text-subtle">{review.date}</span>
              </div>

              <p className="mt-3 text-xs leading-6 text-muted">{review.body}</p>

              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setLiked((current) => ({
                      ...current,
                      [index]: !isLiked,
                    }));
                    if (isDisliked) {
                      setDisliked((current) => ({
                        ...current,
                        [index]: false,
                      }));
                    }
                  }}
                  aria-pressed={isLiked}
                  className={`inline-flex items-center gap-1 text-[11px] transition ${
                    isLiked ? "text-success" : "text-subtle hover:text-success"
                  }`}
                >
                  <ThumbsUpIcon size={14} />
                  {formatNumber(review.likes + (isLiked ? 1 : 0))}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDisliked((current) => ({
                      ...current,
                      [index]: !isDisliked,
                    }));
                    if (isLiked) {
                      setLiked((current) => ({
                        ...current,
                        [index]: false,
                      }));
                    }
                  }}
                  aria-pressed={isDisliked}
                  className={`inline-flex items-center gap-1 text-[11px] transition ${
                    isDisliked ? "text-sale" : "text-subtle hover:text-sale"
                  }`}
                >
                  <ThumbsDownIcon size={14} />
                  {formatNumber(review.dislikes + (isDisliked ? 1 : 0))}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
