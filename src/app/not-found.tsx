import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/shared/components/ui/button";
import { SearchIcon } from "@/shared/components/ui/icons";

export const metadata: Metadata = {
  title: "صفحه پیدا نشد",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-primary-ghost text-primary">
        <SearchIcon size={38} />
      </span>
      <p className="text-5xl font-bold text-primary">۴۰۴</p>
      <h1 className="text-xl font-bold text-ink">صفحه پیدا نشد</h1>
      <p className="max-w-md text-xs leading-6 text-muted">
        آدرسی که وارد کرده‌اید وجود ندارد یا ممکن است جابه‌جا شده باشد. از محصولات
        پرفروش هدویگ دیدن کنید یا به صفحه اصلی برگردید.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <Link href="/" className={buttonClass("primary", "md")}>
          صفحه اصلی
        </Link>
        <Link href="/products" className={buttonClass("outline", "md")}>
          مشاهده محصولات
        </Link>
      </div>
    </div>
  );
}
