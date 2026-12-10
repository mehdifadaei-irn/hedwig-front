"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  LoginIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "@/components/ui/icons";
import { toPersianDigits } from "@/lib/format";

type Step = "phone" | "otp" | "done";
type Mode = "login" | "register";

export function LoginForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = phone.replace(/\s/g, "");

    if (!/^09\d{9}$/.test(value)) {
      setError("شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
      return;
    }

    setError("");
    setStep("otp");
  }

  function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (otp !== "123456") {
      setError("کد وارد شده صحیح نیست. کد نمایشی: ۱۲۳۴۵۶");
      return;
    }

    setError("");
    setStep("done");
    try {
      window.localStorage.setItem(
        "hedwig:auth:v1",
        JSON.stringify({ phone, mode }),
      );
    } catch {
      // Storage may be unavailable.
    }
  }

  if (step === "done") {
    return (
      <div className="card-surface flex flex-col items-center gap-3 p-8 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-success-soft text-success">
          <CheckCircleIcon size={34} />
        </span>
        <h1 className="text-lg font-bold text-ink">
          {mode === "login" ? "با موفقیت وارد شدید" : "حساب شما ساخته شد"}
        </h1>
        <p className="text-xs text-muted">
          شماره {toPersianDigits(phone)} با موفقیت تأیید شد.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/products"
            className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white"
          >
            شروع خرید
          </Link>
          <Link
            href="/account"
            className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-primary"
          >
            پروفایل من
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-ink">
          {mode === "login" ? "ورود به هدویگ" : "ساخت حساب جدید"}
        </h1>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[11px] text-muted transition hover:text-primary"
        >
          صفحه اصلی
          <ArrowRightIcon size={14} />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 rounded-xl bg-surface p-1">
        {(
          [
            { id: "login", label: "ورود" },
            { id: "register", label: "ثبت نام" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setStep("phone");
              setError("");
              setOtp("");
            }}
            aria-pressed={mode === tab.id}
            className={`h-9 rounded-lg text-xs font-semibold transition ${
              mode === tab.id
                ? "bg-white text-primary shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {step === "phone" ? (
        <form onSubmit={sendCode} className="mt-5">
          <label
            htmlFor="login-phone"
            className="mb-1.5 block text-[11px] text-muted"
          >
            شماره موبایل
          </label>
          <div className="relative">
            <input
              id="login-phone"
              type="tel"
              inputMode="numeric"
              dir="ltr"
              required
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                setError("");
              }}
              placeholder="09101234567"
              className="h-11 w-full rounded-xl border border-line px-3 text-sm outline-none transition placeholder:text-subtle focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
            <LoginIcon
              size={18}
              className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-subtle"
            />
          </div>

          {error ? (
            <p className="mt-2 text-[11px] text-sale" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            دریافت کد تأیید
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-5">
          <p className="text-[11px] text-muted">
            کد تأیید به شماره {phone} ارسال شد.
          </p>
          <label
            htmlFor="login-otp"
            className="mb-1.5 mt-3 block text-[11px] text-muted"
          >
            کد تأیید
          </label>
          <input
            id="login-otp"
            inputMode="numeric"
            dir="ltr"
            required
            maxLength={6}
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value);
              setError("");
            }}
            placeholder="- - - - - -"
            className="h-11 w-full rounded-xl border border-line px-3 text-center text-sm tracking-[0.5em] outline-none transition placeholder:tracking-normal placeholder:text-subtle focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />

          {error ? (
            <p className="mt-2 text-[11px] text-sale" role="alert">
              {error}
            </p>
          ) : (
            <p className="mt-2 text-[10px] text-subtle">
              کد نمایشی برای تست: ۱۲۳۴۵۶
            </p>
          )}

          <button
            type="submit"
            className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            تأیید و ادامه
          </button>

          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setOtp("");
              setError("");
            }}
            className="mt-2 h-9 w-full rounded-lg text-[11px] text-muted transition hover:text-primary"
          >
            تغییر شماره موبایل
          </button>
        </form>
      )}

      <ul className="mt-5 grid gap-2 border-t border-line-soft pt-4">
        {[
          { icon: ShieldCheckIcon, text: "اطلاعات شما به‌صورت امن ذخیره می‌شود" },
          { icon: TruckIcon, text: "پیگیری سریع سفارش‌ها و آدرس‌ها" },
        ].map((item) => {
          const ItemIcon = item.icon;
          return (
            <li
              key={item.text}
              className="flex items-center gap-2 text-[10px] text-muted"
            >
              <ItemIcon size={15} className="text-primary" />
              {item.text}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
