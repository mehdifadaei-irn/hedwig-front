"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/features/cart/cart.hooks";
import {
  type Address,
  type CheckoutData,
  provinces,
  readCheckoutData,
  type ShippingMethod,
  sampleAddress,
  shippingMethods,
  writeCheckoutData,
} from "@/features/checkout";
import { buttonClass } from "@/shared/components/ui/button";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  MapPinIcon,
  TruckIcon,
} from "@/shared/components/ui/icons";
import { formatPrice } from "@/shared/lib/format";
import { CheckoutSteps } from "./checkout-steps";
import { OrderItemsStrip } from "./order-items-strip";
import { OrderSummary } from "./order-summary";

export function CheckoutAddressView() {
  const router = useRouter();
  const { items, count, subtotal, oldSubtotal, savings, ready } = useCart();
  const [data, setData] = useState<CheckoutData>({
    address: sampleAddress,
    shipping: "pishtaz",
  });
  const [form, setForm] = useState<Address>(sampleAddress);
  const [editing, setEditing] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setData(readCheckoutData());
    setHydrated(true);
  }, []);

  function updateShipping(shipping: ShippingMethod) {
    const next = { ...data, shipping };
    setData(next);
    writeCheckoutData(next);
  }

  function saveAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = { ...data, address: form };
    setData(next);
    writeCheckoutData(next);
    setEditing(false);
  }

  function goToPayment() {
    writeCheckoutData(data);
    router.push("/checkout/payment");
  }

  if (!ready || !hydrated) {
    return (
      <div className="container-page py-4">
        <CheckoutSteps current={2} />
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="h-[460px] animate-pulse rounded-xl bg-surface-mid" />
          <div className="h-[320px] animate-pulse rounded-xl bg-surface-mid" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-4">
        <CheckoutSteps current={2} />
        <div className="card-surface mt-6 flex flex-col items-center gap-3 px-4 py-16 text-center">
          <h1 className="text-lg font-bold text-ink">سبد خرید خالی است</h1>
          <p className="text-xs text-muted">
            برای ادامه فرآیند خرید ابتدا محصولی به سبد اضافه کنید.
          </p>
          <Link href="/products" className={buttonClass("primary", "md")}>
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  const selectedShipping = shippingMethods.find(
    (method) => method.id === data.shipping,
  );

  return (
    <div className="container-page py-4">
      <CheckoutSteps current={2} />

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="min-w-0 space-y-4">
          <section
            aria-labelledby="address-heading"
            className="card-surface p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-3">
              <h1 id="address-heading" className="text-base font-bold text-ink">
                آدرس و ارسال
              </h1>
              <Link
                href="/cart"
                className="inline-flex items-center gap-1 text-[11px] text-muted transition hover:text-primary"
              >
                بازگشت به سبد
                <ArrowRightIcon size={14} />
              </Link>
            </div>

            {editing ? (
              <form
                onSubmit={saveAddress}
                className="mt-4 grid gap-3 sm:grid-cols-2"
              >
                <div>
                  <label
                    htmlFor="address-name"
                    className="mb-1 block text-[11px] text-muted"
                  >
                    نام و نام خانوادگی
                  </label>
                  <input
                    id="address-name"
                    required
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-line px-3 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="address-phone"
                    className="mb-1 block text-[11px] text-muted"
                  >
                    شماره تماس
                  </label>
                  <input
                    id="address-phone"
                    required
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    value={form.phone}
                    onChange={(event) =>
                      setForm({ ...form, phone: event.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-line px-3 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="address-province"
                    className="mb-1 block text-[11px] text-muted"
                  >
                    استان
                  </label>
                  <select
                    id="address-province"
                    required
                    value={form.province}
                    onChange={(event) =>
                      setForm({ ...form, province: event.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs outline-none"
                  >
                    {provinces.map((province) => (
                      <option key={province} value={province}>
                        {province}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="address-city"
                    className="mb-1 block text-[11px] text-muted"
                  >
                    شهر
                  </label>
                  <input
                    id="address-city"
                    required
                    value={form.city}
                    onChange={(event) =>
                      setForm({ ...form, city: event.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-line px-3 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="address-postal"
                    className="mb-1 block text-[11px] text-muted"
                  >
                    کد پستی
                  </label>
                  <input
                    id="address-postal"
                    required
                    inputMode="numeric"
                    pattern="\d{10}"
                    dir="ltr"
                    value={form.postalCode}
                    onChange={(event) =>
                      setForm({ ...form, postalCode: event.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-line px-3 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="address-line"
                    className="mb-1 block text-[11px] text-muted"
                  >
                    نشانی کامل
                  </label>
                  <textarea
                    id="address-line"
                    required
                    rows={3}
                    value={form.address}
                    onChange={(event) =>
                      setForm({ ...form, address: event.target.value })
                    }
                    className="w-full rounded-lg border border-line px-3 py-2 text-xs outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2">
                  <button
                    type="submit"
                    className={buttonClass("primary", "md")}
                  >
                    <CheckIcon size={16} />
                    ذخیره آدرس
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className={buttonClass("ghost", "md")}
                  >
                    لغو
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 rounded-xl border border-primary/30 bg-primary-ghost/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-primary">
                      ارسال به آدرس انتخاب شده
                    </p>
                    <p className="mt-2 text-xs leading-6 text-ink">
                      {data.address.province}، {data.address.city}،{" "}
                      {data.address.address}
                    </p>
                    <p className="mt-1 text-[10px] text-muted">
                      {data.address.name} | کد پستی: {data.address.postalCode} |
                      تلفن: {data.address.phone}
                    </p>
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-primary shadow-sm">
                    <MapPinIcon size={20} />
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setForm(data.address);
                    setEditing(true);
                  }}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                >
                  تغییر آدرس
                  <ChevronLeftIcon size={12} />
                </button>
              </div>
            )}
          </section>

          <section
            aria-labelledby="shipping-heading"
            className="card-surface p-4 sm:p-5"
          >
            <h2
              id="shipping-heading"
              className="border-b border-line-soft pb-3 text-base font-bold text-ink"
            >
              انتخاب شیوه حمل و نقل
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {shippingMethods.map((method) => {
                const active = data.shipping === method.id;
                return (
                  <label
                    key={method.id}
                    className={`relative flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-4 transition ${
                      active
                        ? "border-primary bg-primary-ghost/40"
                        : "border-line hover:border-primary/30"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      value={method.id}
                      checked={active}
                      onChange={() => updateShipping(method.id)}
                      className="sr-only"
                    />
                    <span
                      className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${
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
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                        <TruckIcon size={15} className="text-primary" />
                        {method.title}
                      </span>
                      <span className="mt-1 block text-[10px] text-subtle">
                        {method.description}
                      </span>
                      <span className="mt-2 block text-xs font-bold text-ink">
                        {formatPrice(method.price)} تومان
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            <p className="mt-3 text-[10px] text-subtle">
              زمان تحویل از لحظه تأیید سفارش محاسبه می‌شود و برای شهر تهران امکان
              ارسال ۲ ساعته وجود دارد.
            </p>
          </section>

          <OrderItemsStrip items={items} />
        </div>

        <aside className="min-w-0 lg:sticky lg:top-[152px]">
          <OrderSummary
            count={count}
            oldSubtotal={oldSubtotal}
            subtotal={subtotal}
            savings={savings}
            shipping={selectedShipping?.price ?? 0}
          >
            <button
              type="button"
              onClick={goToPayment}
              className={buttonClass("primary", "lg", "w-full")}
            >
              ادامه و انتخاب پرداخت
            </button>
          </OrderSummary>
        </aside>
      </div>
    </div>
  );
}
