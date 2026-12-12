export const NAV_ITEMS = [
  { label: "محصولات سگ", href: "/products?category=dog" },
  { label: "محصولات گربه", href: "/products?category=cat" },
  { label: "پرندگان", href: "/products?category=bird" },
  { label: "محصولات سگ", href: "/products?category=dog" },
  { label: "محصولات گربه", href: "/products?category=cat" },
  { label: "پرندگان", href: "/products?category=bird" },
] as const;

import {
  GlobeIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  SendIcon,
} from "@/shared/components/ui/icons";

export const FOOTER_COLUMNS = [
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

export const FOOTER_SOCIALS = [
  { label: "اینستاگرام", icon: InstagramIcon, href: "https://instagram.com" },
  { label: "تلگرام", icon: SendIcon, href: "https://telegram.org" },
  { label: "واتساپ", icon: PhoneIcon, href: "https://whatsapp.com" },
  { label: "ایمیل", icon: MailIcon, href: "mailto:hedwig@gmail.com" },
  { label: "وب‌سایت", icon: GlobeIcon, href: "https://hedwig.com" },
];
