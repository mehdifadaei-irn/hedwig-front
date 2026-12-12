"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductReview, ProductSpec } from "@/features/catalog";
import { CheckCircleIcon } from "@/shared/components/ui/icons";
import { ReviewsSection } from "./reviews-section";

type ProductTabsProps = {
  title: string;
  description: string;
  specs: ProductSpec[];
  features: ProductSpec[];
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
};

const tabs = [
  { id: "description", label: "توضیحات" },
  { id: "specs", label: "مشخصات" },
  { id: "reviews", label: "نظرات" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ProductTabs({
  title,
  description,
  specs,
  features,
  rating,
  reviewCount,
  reviews,
}: ProductTabsProps) {
  const [active, setActive] = useState<TabId>("description");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = tabs
      .map((tab) => document.getElementById(tab.id))
      .filter((element): element is HTMLElement => element !== null);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id as TabId);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.4, 0.7] },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function goTo(id: TabId) {
    setActive(id);
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      ref={containerRef}
      className="card-surface mt-5 overflow-hidden sm:mt-6"
    >
      <div className="sticky top-[120px] z-20 flex items-center gap-1 border-b border-line-soft bg-white/95 px-3 py-2 backdrop-blur-md sm:px-5 md:top-16 lg:top-[136px]">
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => goTo(tab.id)}
              aria-pressed={isActive}
              className={`relative rounded-lg px-3 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-primary-ghost text-primary"
                  : "text-muted hover:bg-surface-mid hover:text-ink"
              }`}
            >
              {tab.label}
              {tab.id === "reviews" ? (
                <span className="ms-1 text-[10px] font-normal text-subtle">
                  {new Intl.NumberFormat("fa-IR").format(reviewCount)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        <section id="description" className="scroll-mt-40">
          <h2 className="text-base font-bold text-ink">توضیحات {title}</h2>
          <p className="mt-3 text-xs leading-7 text-muted">{description}</p>
          <p className="mt-3 text-xs leading-7 text-muted">
            ترکیب مواد اولیه این محصول با نظر متخصصان تغذیه حیوانات خانگی انتخاب
            شده است تا علاوه بر خوش‌طعم بودن، نیازهای روزانه حیوان شما را به
            پروتئین، ویتامین و مواد معدنی تأمین کند. برای بهترین نتیجه، مقدار
            مصرف را بر اساس وزن، سن و سطح فعالیت حیوان تنظیم کنید و همیشه آب
            تازه در اختیار او قرار دهید.
          </p>

          <h3 className="mt-5 text-xs font-bold text-ink">
            مزایای کلیدی این محصول
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {features.map((feature) => (
              <li
                key={feature.label}
                className="flex items-start gap-2 rounded-lg bg-surface px-3 py-2 text-[11px] leading-5 text-muted"
              >
                <CheckCircleIcon
                  size={15}
                  className="mt-0.5 shrink-0 text-success"
                />
                <span>
                  <strong className="font-semibold text-ink">
                    {feature.label}:
                  </strong>{" "}
                  {feature.value}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="specs"
          className="mt-8 scroll-mt-40 border-t border-line-soft pt-6"
        >
          <h2 className="text-base font-bold text-ink">مشخصات محصول</h2>
          <dl className="mx-auto mt-3 max-w-2xl overflow-hidden rounded-xl border border-line">
            {specs.map((spec, index) => (
              <div
                key={spec.label}
                className={`flex items-center justify-between gap-4 px-4 py-2.5 ${
                  index % 2 === 0 ? "bg-surface" : "bg-white"
                }`}
              >
                <dt className="text-[11px] font-medium text-muted">
                  {spec.label}
                </dt>
                <dd className="text-end text-[11px] text-ink">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-8 border-t border-line-soft pt-6">
          <ReviewsSection
            rating={rating}
            reviewCount={reviewCount}
            reviews={reviews}
          />
        </div>
      </div>
    </div>
  );
}
