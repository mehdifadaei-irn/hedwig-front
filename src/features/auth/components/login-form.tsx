"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  HeadphonesIcon,
  LoginIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
} from "@/shared/components/ui/icons";
import { toPersianDigits } from "@/shared/lib/format";
import { requestOtpAction, verifyOtpAction } from "../auth.actions";
import {
  DEMO_ACCOUNT,
  OTP_LENGTH,
  OTP_RESEND_SECONDS,
} from "../auth.constants";
import type { AuthMode, AuthStep } from "../auth.types";
import {
  isValidIranMobile,
  normalizePhone,
  safeNextPath,
  toEnglishDigits,
} from "../auth.utils";

const stepLabels: Record<AuthMode, string[]> = {
  login: ["شماره موبایل", "کد تأیید"],
  register: ["شماره موبایل", "کد تأیید", "اطلاعات حساب"],
};

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const nextPath = safeNextPath(next);

  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<AuthStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const otpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    if (step !== "otp") return;
    const timer = setTimeout(() => otpRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [step]);

  const currentStep = step === "phone" ? 0 : step === "otp" ? 1 : 2;
  const steps = stepLabels[mode];

  function resetFeedback() {
    setError("");
    setNotice("");
  }

  function switchMode(nextMode: AuthMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setStep("phone");
    setOtp("");
    setSeconds(0);
    setAccepted(false);
    resetFeedback();
  }

  function useDemoAccount() {
    setPhone(DEMO_ACCOUNT.phone);
    resetFeedback();
  }

  async function handlePhoneSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizePhone(phone);

    if (!isValidIranMobile(normalized)) {
      setError("شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
      return;
    }

    setPending(true);
    resetFeedback();

    const result = await requestOtpAction(normalized);
    setPending(false);

    if (!result.ok) {
      setError(result.message);
      if (result.retryAfter) setSeconds(result.retryAfter);
      return;
    }

    setPhone(normalized);
    setStep("otp");
    setSeconds(result.retryAfter ?? OTP_RESEND_SECONDS);
    setNotice(
      result.devCode
        ? `کد نمایشی: ${toPersianDigits(result.devCode)}`
        : "کد تأیید به شماره شما ارسال شد.",
    );
  }

  async function handleOtpSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(otp)) {
      setError("کد ۶ رقمی را کامل وارد کنید.");
      return;
    }

    setPending(true);
    resetFeedback();

    const result = await verifyOtpAction(phone, otp);
    setPending(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    if (mode === "register") {
      setStep("details");
      return;
    }

    await finishSignIn("login");
  }

  async function handleDetailsSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      setError("نام و نام خانوادگی را وارد کنید.");
      return;
    }

    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("ایمیل وارد شده معتبر نیست.");
      return;
    }

    if (!accepted) {
      setError("برای ساخت حساب، قوانین و مقررات را بپذیرید.");
      return;
    }

    await finishSignIn("register", {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
    });
  }

  async function finishSignIn(
    authMode: AuthMode,
    extra: Record<string, string> = {},
  ) {
    setPending(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        phone,
        code: otp,
        mode: authMode,
        redirect: false,
        ...extra,
      });

      if (!result || result.error || result.ok === false) {
        setError("شماره موبایل یا کد تأیید صحیح نیست. دوباره تلاش کنید.");
        setPending(false);
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("ورود انجام نشد. اتصال خود را بررسی کنید و دوباره تلاش کنید.");
      setPending(false);
    }
  }

  async function resendCode() {
    if (seconds > 0 || pending) return;

    setPending(true);
    resetFeedback();

    const result = await requestOtpAction(phone);
    setPending(false);

    if (!result.ok) {
      setError(result.message);
      if (result.retryAfter) setSeconds(result.retryAfter);
      return;
    }

    setOtp("");
    setSeconds(result.retryAfter ?? OTP_RESEND_SECONDS);
    setNotice(
      result.devCode
        ? `کد نمایشی جدید: ${toPersianDigits(result.devCode)}`
        : "کد تأیید دوباره ارسال شد.",
    );
    otpRef.current?.focus();
  }

  function editPhone() {
    setStep("phone");
    setOtp("");
    setSeconds(0);
    resetFeedback();
  }

  return (
    <div className="card-surface p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-ink">
            {mode === "login" ? "ورود به هدویگ" : "ساخت حساب جدید"}
          </h1>
          <p className="mt-1 text-[11px] leading-5 text-muted">
            {mode === "login"
              ? "با شماره موبایل و کد تأیید وارد حساب خود شوید."
              : "در چند ثانیه حساب بسازید و خریدهایتان را مدیریت کنید."}
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted transition hover:text-primary"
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
            disabled={pending}
            onClick={() => switchMode(tab.id)}
            aria-pressed={mode === tab.id}
            className={`h-9 rounded-lg text-xs font-semibold transition disabled:opacity-60 ${
              mode === tab.id
                ? "bg-white text-primary shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ol className="mt-4 flex items-start gap-2" aria-label="مراحل ورود">
        {steps.map((label, index) => (
          <li
            key={label}
            className="flex min-w-0 flex-1 items-center gap-1.5"
            aria-current={index === currentStep ? "step" : undefined}
          >
            <span
              className={`grid size-5 shrink-0 place-items-center rounded-full border text-[9px] font-semibold ${
                index <= currentStep
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-white text-subtle"
              }`}
            >
              {index < currentStep ? (
                <CheckIcon size={10} />
              ) : (
                toPersianDigits(index + 1)
              )}
            </span>
            <span
              className={`truncate text-[9px] ${
                index <= currentStep ? "font-medium text-ink" : "text-subtle"
              }`}
            >
              {label}
            </span>
            {index < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className={`h-px flex-1 ${
                  index < currentStep ? "bg-primary" : "bg-line"
                }`}
              />
            ) : null}
          </li>
        ))}
      </ol>

      {step === "phone" ? (
        <form onSubmit={handlePhoneSubmit} className="mt-5" noValidate>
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
              autoComplete="tel"
              dir="ltr"
              required
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                resetFeedback();
              }}
              placeholder="09101234567"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
              className="h-11 w-full rounded-xl border border-line px-3 ps-10 text-sm outline-none transition placeholder:text-subtle focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
            <LoginIcon
              size={18}
              className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-subtle"
            />
          </div>

          {error ? (
            <p
              id="login-error"
              role="alert"
              aria-live="polite"
              className="mt-2 rounded-lg bg-sale-soft px-3 py-2 text-[11px] text-sale"
            >
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={useDemoAccount}
            className="mt-2 flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-primary/25 bg-primary-ghost/60 px-3 py-2 text-[10px] text-primary transition hover:bg-primary-ghost"
          >
            <span className="inline-flex items-center gap-1.5">
              <SparklesIcon size={13} />
              حساب نمایشی: {toPersianDigits(DEMO_ACCOUNT.phone)}
            </span>
            <span className="shrink-0 font-semibold">استفاده</span>
          </button>

          <button
            type="submit"
            disabled={pending}
            className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "در حال ارسال کد..." : "دریافت کد تأیید"}
          </button>
        </form>
      ) : null}

      {step === "otp" ? (
        <form onSubmit={handleOtpSubmit} className="mt-5" noValidate>
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] leading-5 text-muted">
              کد ۶ رقمی ارسال‌شده به{" "}
              <span className="font-semibold text-ink" dir="ltr">
                {toPersianDigits(phone)}
              </span>{" "}
              را وارد کنید.
            </p>
            <button
              type="button"
              onClick={editPhone}
              className="inline-flex shrink-0 items-center gap-0.5 text-[10px] text-primary transition hover:underline"
            >
              ویرایش
              <ChevronRightIcon size={12} />
            </button>
          </div>

          <label
            htmlFor="login-otp"
            className="mb-1.5 mt-3 block text-[11px] text-muted"
          >
            کد تأیید
          </label>
          <input
            ref={otpRef}
            id="login-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            dir="ltr"
            required
            maxLength={OTP_LENGTH}
            value={otp}
            onChange={(event) => {
              setOtp(
                toEnglishDigits(event.target.value)
                  .replace(/\D/g, "")
                  .slice(0, OTP_LENGTH),
              );
              resetFeedback();
            }}
            placeholder="- - - - - -"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
            className="h-12 w-full rounded-xl border border-line px-3 text-center text-lg font-semibold tracking-[0.45em] outline-none transition placeholder:tracking-normal placeholder:text-subtle focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />

          {error ? (
            <p
              id="login-error"
              role="alert"
              aria-live="polite"
              className="mt-2 rounded-lg bg-sale-soft px-3 py-2 text-[11px] text-sale"
            >
              {error}
            </p>
          ) : notice ? (
            <p
              aria-live="polite"
              className="mt-2 rounded-lg bg-success-soft px-3 py-2 text-[11px] text-success"
            >
              {notice}
            </p>
          ) : null}

          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={resendCode}
              disabled={seconds > 0 || pending}
              className="text-[10px] font-medium text-primary transition hover:underline disabled:cursor-not-allowed disabled:text-subtle disabled:no-underline"
            >
              {seconds > 0
                ? `ارسال مجدد تا ${toPersianDigits(seconds)} ثانیه`
                : "ارسال مجدد کد"}
            </button>
            <span className="text-[9px] text-subtle">
              کد نمایشی: {toPersianDigits(DEMO_ACCOUNT.otp)}
            </span>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending
              ? "در حال بررسی..."
              : mode === "register"
                ? "تأیید کد و ادامه"
                : "ورود به حساب"}
          </button>

          <button
            type="button"
            onClick={editPhone}
            className="mt-2 h-9 w-full rounded-lg text-[11px] text-muted transition hover:text-primary"
          >
            تغییر شماره موبایل
          </button>
        </form>
      ) : null}

      {step === "details" ? (
        <form onSubmit={handleDetailsSubmit} className="mt-5" noValidate>
          <p className="text-[11px] leading-5 text-muted">
            شماره{" "}
            <span className="font-semibold text-ink" dir="ltr">
              {toPersianDigits(phone)}
            </span>{" "}
            تأیید شد. برای تکمیل حساب، نام خود را وارد کنید.
          </p>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-first-name"
                className="mb-1 block text-[10px] text-muted"
              >
                نام
              </label>
              <input
                id="signup-first-name"
                required
                autoComplete="given-name"
                value={firstName}
                onChange={(event) => {
                  setFirstName(event.target.value);
                  resetFeedback();
                }}
                className="h-10 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                htmlFor="signup-last-name"
                className="mb-1 block text-[10px] text-muted"
              >
                نام خانوادگی
              </label>
              <input
                id="signup-last-name"
                required
                autoComplete="family-name"
                value={lastName}
                onChange={(event) => {
                  setLastName(event.target.value);
                  resetFeedback();
                }}
                className="h-10 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="signup-email"
                className="mb-1 block text-[10px] text-muted"
              >
                ایمیل <span className="text-subtle">(اختیاری)</span>
              </label>
              <input
                id="signup-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  resetFeedback();
                }}
                placeholder="you@example.com"
                className="h-10 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
          </div>

          <label className="mt-3 flex items-start gap-2 text-[10px] leading-5 text-muted">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(event) => {
                setAccepted(event.target.checked);
                resetFeedback();
              }}
              className="mt-1 size-3.5 shrink-0 accent-[var(--color-primary)]"
            />
            <span>
              <Link
                href="/info/terms"
                className="font-medium text-primary hover:underline"
              >
                قوانین و مقررات
              </Link>{" "}
              و{" "}
              <Link
                href="/info/privacy"
                className="font-medium text-primary hover:underline"
              >
                حریم خصوصی
              </Link>{" "}
              هدویگ را می‌پذیرم.
            </span>
          </label>

          {error ? (
            <p
              id="login-error"
              role="alert"
              aria-live="polite"
              className="mt-2 rounded-lg bg-sale-soft px-3 py-2 text-[11px] text-sale"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "در حال ساخت حساب..." : "ساخت حساب و ورود"}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep("otp");
              resetFeedback();
            }}
            className="mt-2 h-9 w-full rounded-lg text-[11px] text-muted transition hover:text-primary"
          >
            بازگشت به کد تأیید
          </button>
        </form>
      ) : null}

      <ul className="mt-5 grid gap-2 border-t border-line-soft pt-4 sm:grid-cols-2">
        {[
          {
            icon: ShieldCheckIcon,
            text: "اطلاعات شما به‌صورت امن ذخیره می‌شود",
          },
          { icon: TruckIcon, text: "پیگیری سریع سفارش‌ها و آدرس‌ها" },
          { icon: HeadphonesIcon, text: "پشتیبانی اختصاصی هدویگ" },
          { icon: CheckCircleIcon, text: "دسترسی به تخفیف‌های اعضا" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.text}
              className="flex items-center gap-2 text-[10px] text-muted"
            >
              <Icon size={14} className="shrink-0 text-primary" />
              {item.text}
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-center text-[9px] leading-5 text-subtle">
        با ورود یا ثبت‌نام،{" "}
        <Link href="/info/terms" className="text-primary hover:underline">
          قوانین و مقررات
        </Link>{" "}
        هدویگ را می‌پذیرید.
      </p>
    </div>
  );
}
