"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/features/cart/cart.hooks";
import {
  type CheckoutData,
  readCheckoutData,
  sampleAddress,
  shippingPrice,
} from "@/features/checkout";
import { buttonClass } from "@/shared/components/ui/button";
import {
  CheckCircleIcon,
  CheckIcon,
  CreditCardIcon,
  LockIcon,
  TicketIcon,
} from "@/shared/components/ui/icons";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import { CheckoutSteps } from "./checkout-steps";
import { OrderItemsStrip } from "./order-items-strip";
import { OrderSummary } from "./order-summary";

type PaymentMethod = "zarinpal" | "card";

export function PaymentView() {
  const { items, count, subtotal, oldSubtotal, savings, ready, clear } =
    useCart();
  const [data, setData] = useState<CheckoutData>({
    address: sampleAddress,
    shipping: "pishtaz",
  });
  const [hydrated, setHydrated] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("zarinpal");
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [codeMessage, setCodeMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [paid, setPaid] = useState(false);
  const [order, setOrder] = useState<{
    id: string;
    total: number;
    count: number;
  } | null>(null);

  useEffect(() => {
    setData(readCheckoutData());
    setHydrated(true);
  }, []);

  function applyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();

    if (normalized === "HEDWIG10") {
      const amount = Math.round(subtotal * 0.1);
      setDiscount(amount);
      setCodeMessage({
        type: "success",
        text: `کد تخفیف ۱۰٪ اعمال شد (${formatPrice(amount)} تومان).`,
      });
      return;
    }

    if (normalized === "HEDWIG20") {
      const amount = Math.round(subtotal * 0.2);
      setDiscount(amount);
      setCodeMessage({
        type: "success",
        text: `کد تخفیف ۲۰٪ اعمال شد (${formatPrice(amount)} تومان).`,
      });
      return;
    }

    setDiscount(0);
    setCodeMessage({
      type: "error",
      text: "کد تخفیف وارد شده معتبر نیست.",
    });
  }

  function pay() {
    if (!ready || items.length === 0) return;

    const shipping = shippingPrice(data.shipping);
    const total = Math.max(subtotal + shipping - discount, 0);

    setOrder({
      id: `HDW-${Date.now().toString().slice(-8)}`,
      total,
      count,
    });
    setPaid(true);
    clear();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!ready || !hydrated) {
    return (
      <div className="container-page py-4">
        <CheckoutSteps current={3} />
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="h-[460px] animate-pulse rounded-xl bg-surface-mid" />
          <div className="h-[320px] animate-pulse rounded-xl bg-surface-mid" />
        </div>
      </div>
    );
  }

  if (paid && order) {
    return (
      <div className="container-page py-4">
        <CheckoutSteps current={4} />
        <div className="card-surface mt-6 flex flex-col items-center gap-3 px-4 py-14 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-success-soft text-success">
            <CheckCircleIcon size={44} />
          </span>
          <h1 className="text-xl font-bold text-ink">
            سفارش شما با موفقیت ثبت شد
          </h1>
          <p className="text-xs text-muted">
            شماره سفارش:{" "}
            <span className="font-semibold text-ink" dir="ltr">
              {order.id}
            </span>
          </p>
          <p className="text-sm font-bold text-ink">
            مبلغ پرداخت شده: {formatPrice(order.total)} تومان
          </p>
          <p className="max-w-md text-xs leading-6 text-muted">
            {formatNumber(order.count)} کالا برای شما رزرو شد. جزئیات سفارش و
            وضعیت ارسال از طریق پیامک برای شما ارسال می‌شود.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Link href="/products" className={buttonClass("primary", "md")}>
              ادامه خرید
            </Link>
            <Link href="/" className={buttonClass("outline", "md")}>
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-4">
        <CheckoutSteps current={3} />
        <div className="card-surface mt-6 flex flex-col items-center gap-3 px-4 py-16 text-center">
          <h1 className="text-lg font-bold text-ink">سبد خرید خالی است</h1>
          <p className="text-xs text-muted">
            برای پرداخت ابتدا محصولی به سبد خرید اضافه کنید.
          </p>
          <Link href="/products" className={buttonClass("primary", "md")}>
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  const shipping = shippingPrice(data.shipping);

  return (
    <div className="container-page py-4">
      <CheckoutSteps current={3} />

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="min-w-0 space-y-4">
          <section
            aria-labelledby="payment-heading"
            className="card-surface p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-3">
              <h1 id="payment-heading" className="text-base font-bold text-ink">
                انتخاب شیوه پرداخت
              </h1>
              <Link
                href="/checkout"
                className="inline-flex items-center gap-1 text-[11px] text-muted transition hover:text-primary"
              >
                <CheckIcon size={14} />
                آدرس و ارسال
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {[
                {
                  id: "zarinpal" as const,
                  title: "پرداخت کامل با زرین‌پال",
                  description:
                    "پرداخت امن به وسیله کلیه کارت‌های عضو شتاب از طریق درگاه زرین‌پال",
                  icon: null,
                },
                {
                  id: "card" as const,
                  title: "پرداخت با کارت بانکی",
                  description:
                    "انتقال به درگاه امن بانکی و پرداخت آنی با کارت‌های عضو شتاب",
                  icon: CreditCardIcon,
                },
              ].map((option) => {
                const active = method === option.id;
                const OptionIcon = option.icon;
                return (
                  <label
                    key={option.id}
                    className={`relative flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 transition ${
                      active
                        ? "border-primary bg-primary-ghost/30"
                        : "border-line hover:border-primary/30"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.id}
                      checked={active}
                      onChange={() => setMethod(option.id)}
                      className="sr-only"
                    />
                    <span
                      className={`grid size-4 shrink-0 place-items-center rounded-full border ${
                        active
                          ? "border-primary bg-primary"
                          : "border-line bg-white"
                      }`}
                      aria-hidden="true"
                    >
                      {active ? (
                        <span className="size-1.5 rounded-full bg-white" />
                      ) : null}
                    </span>

                    <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-ink">
                          {option.title}
                        </span>
                        <span className="mt-1 block text-[10px] leading-5 text-subtle">
                          {option.description}
                        </span>
                      </span>

                      {option.id === "zarinpal" ? (
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#ffd200] text-sm font-bold text-[#1f2a52]">
                          Z
                        </span>
                      ) : OptionIcon ? (
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-ghost text-primary">
                          <OptionIcon size={22} />
                        </span>
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </div>

            <p className="mt-4 flex items-start gap-2 rounded-lg bg-surface p-3 text-[10px] leading-5 text-muted">
              <LockIcon size={15} className="mt-0.5 shrink-0 text-primary" />
              اطلاعات شخصی شما برای پردازش سفارش شما و پشتیبانی از تجربه شما در
              این وب‌سایت و برای اهداف دیگری که در سیاست حفظ حریم خصوصی توضیح
              داده شده است استفاده می‌شود.
            </p>
          </section>

          <section
            aria-labelledby="discount-heading"
            className="card-surface p-4 sm:p-5"
          >
            <h2
              id="discount-heading"
              className="flex items-center gap-2 border-b border-line-soft pb-3 text-sm font-bold text-ink"
            >
              <TicketIcon size={18} className="text-primary" />
              کد تخفیف
            </h2>

            <form onSubmit={applyCode} className="mt-4 flex gap-2">
              <label htmlFor="discount-code" className="sr-only">
                کد تخفیف
              </label>
              <input
                id="discount-code"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setCodeMessage(null);
                }}
                placeholder="کد تخفیف را وارد کنید"
                className="h-10 min-w-0 flex-1 rounded-lg border border-line px-3 text-xs outline-none transition placeholder:text-subtle focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              />
              <button
                type="submit"
                className="h-10 shrink-0 rounded-lg bg-primary px-5 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                اعمال کد
              </button>
            </form>

            {codeMessage ? (
              <p
                className={`mt-2 text-[11px] ${
                  codeMessage.type === "success" ? "text-success" : "text-sale"
                }`}
                aria-live="polite"
              >
                {codeMessage.text}
              </p>
            ) : (
              <p className="mt-2 text-[10px] text-subtle">
                کد نمایشی: <span dir="ltr">HEDWIG10</span> یا{" "}
                <span dir="ltr">HEDWIG20</span>
              </p>
            )}
          </section>

          <OrderItemsStrip items={items} />
        </div>

        <aside className="min-w-0 lg:sticky lg:top-[152px]">
          <OrderSummary
            count={count}
            oldSubtotal={oldSubtotal}
            subtotal={subtotal}
            savings={savings}
            shipping={shipping}
            discount={discount}
            note="پرداخت شما در درگاه امن انجام می‌شود و مبلغ سفارش تا اتمام موجودی رزرو می‌ماند."
          >
            <button
              type="button"
              onClick={pay}
              className={buttonClass("primary", "lg", "w-full")}
            >
              <LockIcon size={17} />
              پرداخت و ثبت سفارش
            </button>
          </OrderSummary>
        </aside>
      </div>
    </div>
  );
}
