import Image from "next/image";
import Link from "next/link";
import { LoginIcon, MapPinIcon } from "@/components/ui/icons";
import { CartButton } from "./cart-button";
import { MobileMenu } from "./mobile-menu";
import { SearchForm } from "./search-form";

const navItems = [
  { label: "محصولات سگ", href: "/products?category=dog" },
  { label: "محصولات گربه", href: "/products?category=cat" },
  { label: "پرندگان", href: "/products?category=bird" },
  { label: "محصولات سگ", href: "/products?category=dog" },
  { label: "محصولات گربه", href: "/products?category=cat" },
  { label: "پرندگان", href: "/products?category=bird" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-white/95 shadow-[0_2px_10px_rgba(15,23,42,0.06)] backdrop-blur-md">
      <div className="container-page">
        <div className="flex h-16 items-center gap-2 sm:gap-4 lg:h-[88px]">
          <Link
            href="/"
            aria-label="هدویگ، صفحه اصلی"
            className="flex shrink-0 items-center gap-2"
          >
            <Image
              src="/brand/logo.svg"
              alt=""
              width={44}
              height={32}
              priority
              unoptimized
              className="h-8 w-auto"
            />
            <span className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
              هدویگ
            </span>
          </Link>

          <div className="mx-auto hidden w-full max-w-[640px] md:block">
            <SearchForm inputId="site-search-desktop" />
          </div>

          <div className="ms-auto flex items-center gap-1 sm:gap-2 md:ms-0">
            <CartButton />
            <Link
              href="/login"
              className="hidden h-10 items-center gap-2 rounded-lg border border-primary/45 px-3 text-sm font-semibold text-primary transition hover:bg-primary-ghost sm:inline-flex"
            >
              <LoginIcon size={18} />
              <span className="whitespace-nowrap">ورود | ثبت نام</span>
            </Link>
            <MobileMenu items={navItems} />
          </div>
        </div>

        <div className="hidden h-12 items-center justify-between border-t border-line-soft lg:flex">
          <nav
            aria-label="دسته‌بندی محصولات"
            className="flex items-center gap-6"
          >
            {navItems.map((item, index) => (
              <Link
                key={`${item.href}-${index}`}
                href={item.href}
                className="group flex items-center gap-1.5 text-sm text-muted transition hover:text-primary"
              >
                <Image
                  src="/icons/paw.svg"
                  alt=""
                  width={13}
                  height={16}
                  unoptimized
                  className="opacity-60 transition group-hover:opacity-100"
                />
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/account/addresses"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent-deep transition hover:bg-[#ffd98a]"
          >
            <MapPinIcon size={15} />
            انتخاب آدرس
          </Link>
        </div>

        <div className="pb-3 md:hidden">
          <SearchForm inputId="site-search-mobile" />
        </div>
      </div>
    </header>
  );
}
