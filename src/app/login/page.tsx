import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { safeNextPath } from "@/features/auth";
import { LoginForm } from "@/features/auth/client";
import {
  CheckCircleIcon,
  HeadphonesIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "@/shared/components/ui/icons";

export const instant = false;

export const metadata: Metadata = {
  title: "ورود و ثبت نام",
  description: "ورود یا ثبت نام در پت شاپ آنلاین هدویگ.",
  robots: { index: false, follow: true },
};

const benefits = [
  { icon: TruckIcon, text: "پیگیری آسان سفارش‌ها" },
  { icon: CheckCircleIcon, text: "ذخیره چند آدرس تحویل" },
  { icon: ShieldCheckIcon, text: "دسترسی به تخفیف‌های ویژه اعضا" },
  { icon: HeadphonesIcon, text: "پشتیبانی اختصاصی" },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  await connection();

  const params = await searchParams;
  const next = safeNextPath(
    Array.isArray(params.next) ? params.next[0] : params.next,
  );
  const session = await auth();

  if (session?.user) {
    redirect(next);
  }

  return (
    <div className="container-page flex justify-center py-8 sm:py-10">
      <div className="grid w-full max-w-4xl items-start gap-5 md:grid-cols-[minmax(0,1fr)_320px] md:gap-6">
        <LoginForm next={next} />

        <aside className="overflow-hidden rounded-2xl bg-primary p-6 text-white">
          <p className="text-xs text-white/70">هدویگ، همراه شما</p>
          <h2 className="mt-2 text-xl font-bold leading-8">
            خرید آسان‌تر برای حیوان خانگی‌تان
          </h2>
          <p className="mt-3 text-xs leading-6 text-white/80">
            با ساخت حساب کاربری، سفارش‌ها و آدرس‌های خود را مدیریت کنید و از
            پیشنهادهای اختصاصی هدویگ باخبر شوید.
          </p>

          <ul className="mt-5 space-y-3 text-[11px] text-white/85">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <li key={benefit.text} className="flex items-center gap-2">
                  <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-white/10">
                    <Icon size={13} />
                  </span>
                  {benefit.text}
                </li>
              );
            })}
          </ul>

          <div className="mt-6 rounded-xl bg-white/10 p-3">
            <p className="text-[10px] leading-5 text-white/80">
              سؤالی دارید؟ تیم پشتیبانی هدویگ کنار شماست.
            </p>
            <Link
              href="/info/contact"
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-white transition hover:text-accent-soft"
            >
              تماس با پشتیبانی
              <span aria-hidden="true">←</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
