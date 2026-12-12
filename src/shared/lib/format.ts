const persianNumber = new Intl.NumberFormat("fa-IR");

export function formatNumber(value: number) {
  return persianNumber.format(value);
}

export function formatPrice(value: number) {
  return persianNumber.format(value).replace(/٬/g, ".");
}

export function formatToman(value: number) {
  return `${formatPrice(value)} تومان`;
}

export function formatRating(value: number) {
  return persianNumber.format(value);
}

export function toPersianDigits(value: string | number) {
  return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
