"use client";

import { useEffect, useState } from "react";
import { AdminCard, AdminPageHeader } from "@/features/admin/components/ui";
import { CheckIcon, SaveIcon } from "@/shared/components/ui/icons";

export function SettingsForm() {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2200);
    return () => clearTimeout(timer);
  }, [saved]);

  return (
    <>
      <AdminPageHeader
        title="تنظیمات فروشگاه"
        description="اطلاعات تماس، ارسال و تنظیمات عمومی پنل مدیریت."
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
        className="grid gap-3 xl:grid-cols-2 xl:items-start"
      >
        <AdminCard className="p-4">
          <h2 className="border-b border-line-soft pb-2.5 text-xs font-bold text-ink">
            اطلاعات فروشگاه
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              { id: "store-name", label: "نام فروشگاه", defaultValue: "هدویگ" },
              {
                id: "store-phone",
                label: "شماره تماس",
                defaultValue: "09102253422",
              },
              {
                id: "store-email",
                label: "ایمیل",
                defaultValue: "hedwig@gmail.com",
                ltr: true,
              },
              {
                id: "store-instagram",
                label: "اینستاگرام",
                defaultValue: "hedwig",
                ltr: true,
              },
            ].map((field) => (
              <div key={field.id}>
                <label
                  htmlFor={field.id}
                  className="mb-1 block text-[10px] text-muted"
                >
                  {field.label}
                </label>
                <input
                  id={field.id}
                  defaultValue={field.defaultValue}
                  dir={field.ltr ? "ltr" : undefined}
                  className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label
                htmlFor="store-address"
                className="mb-1 block text-[10px] text-muted"
              >
                نشانی
              </label>
              <textarea
                id="store-address"
                defaultValue="تهران، خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹"
                rows={3}
                className="w-full rounded-lg border border-line px-3 py-2 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard className="p-4">
          <h2 className="border-b border-line-soft pb-2.5 text-xs font-bold text-ink">
            ارسال و پرداخت
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="shipping"
              >
                هزینه ارسال (تومان)
              </label>
              <input
                id="shipping"
                defaultValue="199000"
                inputMode="numeric"
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="free-shipping"
              >
                سقف ارسال رایگان (تومان)
              </label>
              <input
                id="free-shipping"
                defaultValue="5000000"
                inputMode="numeric"
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="payment"
              >
                درگاه پرداخت
              </label>
              <select
                id="payment"
                defaultValue="zarinpal"
                className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[11px] text-ink outline-none"
              >
                <option value="zarinpal">زرین‌پال</option>
                <option value="card">کارت به کارت</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-5 text-xs font-semibold text-white transition hover:bg-primary-hover"
          >
            {saved ? <CheckIcon size={15} /> : <SaveIcon size={15} />}
            {saved ? "ذخیره شد" : "ذخیره تنظیمات"}
          </button>
        </AdminCard>
      </form>

      {saved ? (
        <output
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-xs text-white shadow-float"
        >
          تنظیمات با موفقیت ذخیره شد
        </output>
      ) : null}
    </>
  );
}
