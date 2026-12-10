import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "ورود و ثبت نام",
  description: "ورود یا ثبت نام در پت شاپ آنلاین هدویگ.",
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return (
    <div className="container-page flex justify-center py-10">
      <div className="grid w-full max-w-4xl items-start gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <LoginForm />

        <aside className="rounded-2xl bg-primary p-6 text-white">
          <p className="text-xs text-white/70">هدویگ، همراه شما</p>
          <h2 className="mt-2 text-xl font-bold leading-8">
            خرید آسان‌تر برای حیوان خانگی‌تان
          </h2>
          <p className="mt-3 text-xs leading-6 text-white/80">
            با ساخت حساب کاربری، سفارش‌ها و آدرس‌های خود را مدیریت کنید و از
            پیشنهادهای اختصاصی هدویگ باخبر شوید.
          </p>
          <ul className="mt-5 space-y-3 text-[11px] text-white/85">
            <li>✓ پیگیری آسان سفارش‌ها</li>
            <li>✓ ذخیره چند آدرس تحویل</li>
            <li>✓ دسترسی به تخفیف‌های ویژه اعضا</li>
            <li>✓ پشتیبانی اختصاصی</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
