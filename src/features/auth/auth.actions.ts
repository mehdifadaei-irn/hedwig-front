"use server";

import {
  DEMO_ACCOUNT,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_SECONDS,
} from "./auth.constants";
import type { AuthActionResult } from "./auth.types";
import { isValidIranMobile, normalizePhone } from "./auth.utils";

/**
 * Mock OTP store. It lives in the server process only and resets on restart.
 * Replace these actions with calls to the backend `/auth/otp/*` endpoints.
 */
const lastRequest = new Map<string, number>();
const failedAttempts = new Map<string, number>();

function expectedCode() {
  return process.env.MOCK_OTP_CODE ?? DEMO_ACCOUNT.otp;
}

export async function requestOtpAction(
  rawPhone: string,
): Promise<AuthActionResult> {
  const phone = normalizePhone(rawPhone);

  if (!isValidIranMobile(phone)) {
    return {
      ok: false,
      message: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.",
    };
  }

  const now = Date.now();
  const previous = lastRequest.get(phone) ?? 0;
  const remaining = Math.ceil(
    (OTP_RESEND_SECONDS * 1000 - (now - previous)) / 1000,
  );

  if (previous && remaining > 0) {
    return {
      ok: false,
      message: `برای ارسال مجدد ${remaining} ثانیه صبر کنید.`,
      retryAfter: remaining,
    };
  }

  lastRequest.set(phone, now);
  failedAttempts.delete(phone);

  return {
    ok: true,
    message: "کد تأیید به شماره شما ارسال شد.",
    retryAfter: OTP_RESEND_SECONDS,
    ...(process.env.NODE_ENV !== "production"
      ? { devCode: expectedCode() }
      : {}),
  };
}

export async function verifyOtpAction(
  rawPhone: string,
  rawCode: string,
): Promise<AuthActionResult> {
  const phone = normalizePhone(rawPhone);
  const code = rawCode.trim();

  if (!isValidIranMobile(phone)) {
    return { ok: false, message: "شماره موبایل معتبر نیست." };
  }

  if (!lastRequest.has(phone)) {
    return {
      ok: false,
      message: "ابتدا کد تأیید را دریافت کنید.",
    };
  }

  const attempts = (failedAttempts.get(phone) ?? 0) + 1;
  if (attempts > OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      message: "تعداد تلاش‌ها بیش از حد مجاز است. کد جدید دریافت کنید.",
    };
  }

  if (code !== expectedCode()) {
    failedAttempts.set(phone, attempts);
    return {
      ok: false,
      message: `کد تأیید صحیح نیست. ${OTP_MAX_ATTEMPTS - attempts + 1} تلاش باقی مانده است.`,
    };
  }

  failedAttempts.delete(phone);
  return { ok: true, message: "کد تأیید شد." };
}
