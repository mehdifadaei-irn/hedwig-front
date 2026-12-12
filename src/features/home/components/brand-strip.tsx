import Image from "next/image";

export function BrandStrip() {
  return (
    <section aria-labelledby="brands-heading">
      <h2 id="brands-heading" className="sr-only">
        برندهای معتبر حیوانات خانگی
      </h2>
      <div className="no-scrollbar overflow-x-auto rounded-xl border border-line-soft bg-white px-3 py-2 sm:overflow-hidden sm:px-5 sm:py-3">
        <Image
          src="/images/banners/brands.png"
          alt="برندهای معتبر رویال کینین، سولوئس، ویتابیف، چستد، جوسرا، مونگه و وینستون"
          width={1920}
          height={173}
          sizes="(max-width: 640px) 720px, (max-width: 1440px) 100vw, 1320px"
          className="h-auto w-[720px] max-w-none sm:w-full"
        />
      </div>
    </section>
  );
}
