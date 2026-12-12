import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon } from "@/shared/components/ui/icons";

const banners = [
  {
    eyebrow: "Dr.Clauder's",
    title: "ضمانت اصالت کالا با Dr.Clauder's",
    description: "مراقبت تخصصی از پوست و موی حیوان شما",
    href: "/products?category=dog",
    image: "/images/products/dog-food-solace.png",
    alt: "محصولات دکتر کلاودرز",
    theme: "bg-[#fdf3e1]",
    accent: "text-[#b3261e]",
    text: "text-[#3b2a16]",
  },
  {
    eyebrow: "Monge",
    title: "غذای کامل و متعادل برای رشد و شادی سگ شما",
    description: "حاوی Fructo-Oligosaccharides و پروتئین باکیفیت",
    href: "/products?category=cat",
    image: "/images/products/cat-jar-wanpy.png",
    alt: "محصولات مونگه",
    theme: "bg-[#eef4ff]",
    accent: "text-[#1d4ed8]",
    text: "text-[#14264d]",
  },
  {
    eyebrow: "Dr.Clauder's",
    title: "تغذیه تخصصی، سلامت روزانه",
    description: "انتخابی مطمئن برای حیوان خانگی شما",
    href: "/products",
    image: "/images/products/cat-box-asoopet.png",
    alt: "محصولات تخصصی حیوانات خانگی",
    theme: "bg-[#fdf3e1]",
    accent: "text-[#b3261e]",
    text: "text-[#3b2a16]",
  },
];

export function PromoBanners({ className = "" }: { className?: string }) {
  return (
    <section aria-label="پیشنهادهای برندها" className={className}>
      <div className="grid gap-3 md:grid-cols-3">
        {banners.map((banner) => (
          <Link
            key={banner.title}
            href={banner.href}
            className={`group relative flex min-h-[132px] items-center overflow-hidden rounded-xl px-4 py-4 ${banner.theme}`}
          >
            <div className="relative z-10 max-w-[62%]">
              <p
                className={`text-[10px] font-bold uppercase tracking-wide ${banner.accent}`}
              >
                {banner.eyebrow}
              </p>
              <h3 className={`mt-1 text-sm font-bold leading-6 ${banner.text}`}>
                {banner.title}
              </h3>
              <p className="mt-1 line-clamp-1 text-[10px] text-muted">
                {banner.description}
              </p>
              <span className="mt-2 inline-flex items-center gap-0.5 text-[10px] font-semibold text-primary">
                مشاهده محصولات
                <ChevronLeftIcon size={12} />
              </span>
            </div>

            <div className="absolute -bottom-3 end-1 h-[118%] w-[40%] transition duration-300 group-hover:scale-105">
              <Image
                src={banner.image}
                alt={banner.alt}
                fill
                sizes="(max-width: 768px) 35vw, 160px"
                className="object-contain drop-shadow-md mix-blend-multiply"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
