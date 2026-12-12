"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { updateProfileAction } from "@/features/account/account.actions";
import type {
  AccountGender,
  AccountUser,
  ProfileUpdateInput,
} from "@/features/account/account.types";
import { CheckIcon, SaveIcon, UserIcon } from "@/shared/components/ui/icons";
import { AccountPageHeader } from "./page-header";

export function ProfileForm({ user }: { user: AccountUser }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<ProfileUpdateInput>({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    email: user.email,
    nationalId: user.nationalId,
    birthDate: user.birthDate,
    gender: user.gender,
  });
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateProfileAction(form);
      setToast(result.message);
      if (result.ok) router.refresh();
    });
  }

  function setField<K extends keyof ProfileUpdateInput>(
    key: K,
    value: ProfileUpdateInput[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <>
      <AccountPageHeader
        title="اطلاعات حساب من"
        description="اطلاعات شخصی و راه‌های ارتباطی حساب خود را به‌روز کنید."
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-start">
        <form onSubmit={submit} className="card-surface p-4">
          <div className="flex items-center gap-2 border-b border-line-soft pb-3">
            <span className="grid size-8 place-items-center rounded-lg bg-primary-ghost text-primary">
              <UserIcon size={16} />
            </span>
            <h2 className="text-xs font-bold text-ink">اطلاعات شخصی</h2>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="first-name"
              >
                نام
              </label>
              <input
                id="first-name"
                required
                value={form.firstName}
                onChange={(event) => setField("firstName", event.target.value)}
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="last-name"
              >
                نام خانوادگی
              </label>
              <input
                id="last-name"
                required
                value={form.lastName}
                onChange={(event) => setField("lastName", event.target.value)}
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="profile-phone"
              >
                شماره موبایل
              </label>
              <input
                id="profile-phone"
                required
                dir="ltr"
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="profile-email"
              >
                ایمیل
              </label>
              <input
                id="profile-email"
                type="email"
                dir="ltr"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="national-id"
              >
                کد ملی
              </label>
              <input
                id="national-id"
                dir="ltr"
                value={form.nationalId}
                onChange={(event) => setField("nationalId", event.target.value)}
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="birth-date"
              >
                تاریخ تولد
              </label>
              <input
                id="birth-date"
                dir="ltr"
                placeholder="1370/04/12"
                value={form.birthDate}
                onChange={(event) => setField("birthDate", event.target.value)}
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="gender"
              >
                جنسیت
              </label>
              <select
                id="gender"
                value={form.gender}
                onChange={(event) =>
                  setField("gender", event.target.value as AccountGender)
                }
                className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[11px] text-ink outline-none"
              >
                <option value="male">آقا</option>
                <option value="female">خانم</option>
                <option value="unspecified">ترجیح می‌دهم نگویم</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-[11px] font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
          >
            {pending ? <CheckIcon size={14} /> : <SaveIcon size={14} />}
            {pending ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </button>
        </form>

        <aside className="card-surface p-4">
          <p className="text-[10px] text-subtle">حساب کاربری</p>
          <p className="mt-1 text-sm font-bold text-ink">
            {user.firstName} {user.lastName}
          </p>
          <p className="mt-1 text-[10px] text-muted" dir="ltr">
            {user.phone}
          </p>
          {user.email ? (
            <p className="mt-0.5 text-[10px] text-muted" dir="ltr">
              {user.email}
            </p>
          ) : null}
          <div className="mt-3 rounded-lg bg-surface p-3 text-[10px] leading-5 text-muted">
            اطلاعات شما برای پردازش سفارش‌ها و پشتیبانی استفاده می‌شود. برای تغییر
            شماره موبایل با پشتیبانی تماس بگیرید.
          </div>
        </aside>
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
