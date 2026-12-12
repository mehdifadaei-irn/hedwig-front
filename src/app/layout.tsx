import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CartButton, CartProvider } from "@/features/cart/client";
import { catalogProducts } from "@/features/catalog";
import { Footer } from "@/shared/components/layout/footer";
import { Header } from "@/shared/components/layout/header";
import {
  jsonLdScript,
  organizationJsonLd,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  websiteJsonLd,
} from "@/shared/lib/seo";
import "./globals.css";

const vazirmatn = localFont({
  src: [
    { path: "../../public/fonts/Vazirmatn-Light.woff2", weight: "300" },
    { path: "../../public/fonts/Vazirmatn-Regular.woff2", weight: "400" },
    { path: "../../public/fonts/Vazirmatn-SemiBold.woff2", weight: "600" },
    { path: "../../public/fonts/Vazirmatn-Bold.woff2", weight: "700" },
  ],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | هدویگ",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  generator: "Next.js",
  keywords: [
    "هدویگ",
    "Hedwig",
    "پت شاپ",
    "پت شاپ آنلاین",
    "خرید لوازم حیوانات خانگی",
    "فروشگاه حیوانات خانگی",
    "خرید غذای سگ",
    "خرید غذای گربه",
    "غذای خشک سگ",
    "غذای خشک گربه",
    "تشویقی سگ و گربه",
    "اسباب بازی حیوانات خانگی",
    "لوازم بهداشتی حیوانات",
    "لوازم سگ و گربه",
    "pet shop",
    "pet supplies",
  ],
  authors: [{ name: "هدویگ", url: SITE_URL }],
  creator: "هدویگ",
  publisher: "هدویگ",
  category: "shopping",
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "هدویگ | پت شاپ آنلاین",
    description:
      "هر آنچه حیوان خانگی شما نیاز دارد، از غذا و تشویقی تا اسباب بازی و لوازم نگهداری، در فروشگاه آنلاین هدویگ پیدا کنید.",
    images: [
      {
        url: "/images/banners/hero.png",
        width: 2880,
        height: 600,
        alt: "پت شاپ آنلاین هدویگ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "هدویگ | پت شاپ آنلاین",
    description: SITE_DESCRIPTION,
    images: ["/images/banners/hero.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#2f3b62",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body id="top" className="flex min-h-full flex-col bg-white text-ink">
        <a
          href="#main"
          className="sr-only z-[100] rounded-md bg-primary px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:top-3 focus:start-3"
        >
          رفتن به محتوای اصلی
        </a>

        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted JSON-LD generated from local data
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted JSON-LD generated from local data
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
        />

        <CartProvider products={catalogProducts}>
          <Header cartButton={<CartButton />} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
