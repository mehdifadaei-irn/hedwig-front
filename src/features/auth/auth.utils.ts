const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Convert Persian/Arabic digits to ASCII digits. */
export function toEnglishDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persian = PERSIAN_DIGITS.indexOf(digit);
    if (persian >= 0) return String(persian);
    const arabic = ARABIC_DIGITS.indexOf(digit);
    return arabic >= 0 ? String(arabic) : digit;
  });
}

/** Normalize user input to `09xxxxxxxxx`. */
export function normalizePhone(value: string) {
  return toEnglishDigits(value).replace(/[\s\-()]/g, "");
}

export function isValidIranMobile(value: string) {
  return /^09\d{9}$/.test(normalizePhone(value));
}

/**
 * Only allow same-origin relative paths after login.
 * Prevents open redirects via `?next=https://evil.example`.
 */
export function safeNextPath(
  value: string | null | undefined,
  fallback = "/account",
) {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\") || value.startsWith("/login")) return fallback;
  return value;
}
