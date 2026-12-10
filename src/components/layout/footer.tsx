import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpIcon,
  ClockIcon,
  GlobeIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  SendIcon,
} from "@/components/ui/icons";
import { NewsletterForm } from "./newsletter-form";

const columns = [
  {
    title: "راهنمای خرید از هدویگ",
    links: [
      { label: "نحوه ثبت سفارش", href: "/info/faq#order" },
      { label: "رویه ارسال سفارش", href: "/info/faq#shipping" },
      { label: "شیوه‌های پرداخت", href: "/info/faq#payment" },
    ],
  },
  {
    title: "خدمات مشتریان",
    links: [
      { label: "پروفایل کاربری", href: "/account" },
      { label: "پاسخ به پرسش‌های متداول", href: "/info/faq" },
      { label: "رویه‌های بازگرداندن کالا", href: "/info/faq#returns" },
      { label: "شرایط استفاده", href: "/info/terms" },
      { label: "حریم خصوصی", href: "/info/privacy" },
      { label: "گزارش باگ", href: "/info/contact" },
    ],
  },
  {
    title: "با هدویگ",
    links: [
      { label: "تماس با ما", href: "/info/contact" },
      { label: "درباره ما", href: "/info/about" },
      { label: "قوانین و مقررات", href: "/info/terms" },
      { label: "دانلود برنامه موبایل", href: "/info/app" },
    ],
  },
];

const socials = [
  { label: "اینستاگرام", icon: InstagramIcon, href: "https://instagram.com" },
  { label: "تلگرام", icon: SendIcon, href: "https://telegram.org" },
  { label: "واتساپ", icon: PhoneIcon, href: "https://whatsapp.com" },
  { label: "ایمیل", icon: MailIcon, href: "mailto:hedwig@gmail.com" },
  { label: "وب‌سایت", icon: GlobeIcon, href: "https://hedwig.com" },
];

export function Footer() {
  return (
    <footer className="mt-14 border-t border-line-soft bg-white">
      <div className="container-page py-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium text-muted transition hover:border-primary/40 hover:text-primary"
          >
            <ArrowUpIcon size={16} />
            بازگشت به بالا
          </Link>
          <Link href="/" className="flex items-center gap-2" aria-label="هدویگ">
            <Image
              src="/brand/logo-footer.svg"
              alt=""
              width={52}
              height={37}
              unoptimized
            />
            <span className="text-2xl font-bold text-primary">هدویگ</span>
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-y border-line-soft py-5 text-xs text-muted md:text-sm">
          <span className="inline-flex items-center gap-2">
            <PhoneIcon size={16} className="text-subtle" />
            شماره تماس: ۰۹۱۰۲۲۵۳۴۲۲
          </span>
          <span className="hidden h-4 w-px bg-line md:block" />
          <a
            href="mailto:hedwig@gmail.com"
            className="inline-flex items-center gap-2 transition hover:text-primary"
          >
            <MailIcon size={16} className="text-subtle" />
            آدرس ایمیل: hedwig@gmail.com
          </a>
          <span className="hidden h-4 w-px bg-line md:block" />
          <span className="inline-flex items-center gap-2">
            <ClockIcon size={16} className="text-subtle" />
            شنبه تا چهارشنبه ۰۸:۰۰ الی ۱۶:۰۰
          </span>
        </div>

        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="mb-4 text-sm font-bold text-ink">
                {column.title}
              </h2>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-muted transition hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="mb-4 text-sm font-bold text-ink">همراه ما باشید</h2>
            <div className="flex items-center gap-2">
              {socials.map((social) => {
                const SocialIcon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="grid size-9 place-items-center rounded-full border border-line text-subtle transition hover:border-primary/40 hover:text-primary"
                  >
                    <SocialIcon size={17} />
                  </a>
                );
              })}
            </div>

            <h2 className="mt-6 text-sm font-bold text-ink">
              از تخفیف‌ها جا نمانید!
            </h2>
            <NewsletterForm />
          </div>
        </div>

        <p className="border-t border-line-soft pt-5 text-center text-[11px] leading-6 text-subtle">
          © ۱۴۰۵ هدویگ — تمامی حقوق مادی و معنوی این وب‌سایت متعلق به پت شاپ
          هدویگ است.
        </p>
      </div>
    </footer>
  );
}
