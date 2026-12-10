"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";

const heroSlide = {
  image: "/images/banners/hero.png",
  alt: "فروشندگان منتخب پت شاپ هدویگ، خرید قسطی با دیجی‌پی و ارسال ۲۴ ساعته در تهران",
  href: "/products",
};

const slides = [1, 2, 3].map((number) => ({
  ...heroSlide,
  id: `selected-sellers-${number}`,
}));

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6500);

    return () => clearInterval(timer);
  }, [paused]);

  function go(direction: "next" | "prev") {
    setIndex((current) =>
      direction === "next"
        ? (current + 1) % slides.length
        : (current - 1 + slides.length) % slides.length,
    );
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="پیشنهادهای ویژه هدویگ"
      className="relative w-full overflow-hidden bg-[#b9a6df]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h1 className="sr-only">
        هدویگ، پت شاپ آنلاین خرید غذای سگ و گربه، تشویقی و لوازم حیوانات خانگی
      </h1>

      <div className="relative h-[240px] sm:h-[320px] lg:h-[400px]">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;

          return (
            // biome-ignore lint/a11y/useSemanticElements: carousel slides use the standard ARIA group pattern
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} از ${slides.length}`}
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-opacity duration-700 ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <Link href={slide.href} className="absolute inset-0 block">
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority={slideIndex === 0}
                  sizes="100vw"
                  className="object-cover object-[60%_center] md:object-right"
                />
              </Link>
            </div>
          );
        })}
      </div>

      <div className="absolute end-4 bottom-4 flex items-center gap-3 sm:end-5 sm:bottom-5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {slides.map((slide, dotIndex) => (
            <span
              key={slide.id}
              className={`h-1.5 rounded-full transition-all ${
                dotIndex === index ? "w-5 bg-white" : "w-1.5 bg-white/55"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => go("prev")}
            aria-label="اسلاید قبلی"
            className="grid size-7 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/35 sm:size-8"
          >
            <ChevronRightIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => go("next")}
            aria-label="اسلاید بعدی"
            className="grid size-7 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/35 sm:size-8"
          >
            <ChevronLeftIcon size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
