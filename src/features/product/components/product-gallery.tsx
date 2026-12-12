"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/features/catalog";

type ProductGalleryProps = {
  images: ProductImage[];
  title: string;
};

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-line-soft bg-white">
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt || title}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 380px"
          className="object-contain p-4 transition duration-300 hover:scale-[1.03]"
        />
        <span className="absolute end-3 top-3 rounded-full bg-surface-mid px-2 py-1 text-[10px] text-muted">
          {images.length > 1
            ? `${new Intl.NumberFormat("fa-IR").format(active + 1)} / ${new Intl.NumberFormat("fa-IR").format(images.length)}`
            : "تصویر محصول"}
        </span>
      </div>

      {images.length > 1 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {images.map((image, index) => (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`نمایش تصویر ${index + 1}`}
              aria-pressed={index === active}
              className={`relative size-[64px] overflow-hidden rounded-lg border bg-white transition ${
                index === active
                  ? "border-primary ring-2 ring-primary/15"
                  : "border-line hover:border-primary/40"
              }`}
            >
              <Image
                src={image.src}
                alt=""
                fill
                sizes="64px"
                className="object-contain p-1"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
