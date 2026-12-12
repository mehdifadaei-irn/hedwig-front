import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/shared/components/layout/breadcrumbs";
import { buttonClass } from "@/shared/components/ui/button";
import { ClockIcon, MailIcon, PhoneIcon } from "@/shared/components/ui/icons";

type InfoSection = {
  id?: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

type InfoPage = {
  title: string;
  description: string;
  intro: string;
  contact?: boolean;
  sections: InfoSection[];
};

const pages: Record<string, InfoPage> = {
  about: {
    title: "درباره هدویگ",
    description:
      "با داستان، مأموریت و ارزش‌های پت شاپ آنلاین هدویگ آشنا شوید؛ فروشگاهی برای تأمین نیازهای واقعی حیوانات خانگی.",
    intro:
      "هدویگ از یک دغدغه ساده شروع شد: دسترسی آسان و مطمئن به غذای مناسب، لوازم باکیفیت و مشاوره تخصصی برای حیوانات خانگی. امروز در کنار هزاران خانواده ایرانی هستیم تا انتخاب بهتری برای همراهان کوچکشان داشته باشند.",
    sections: [
      {
        heading: "مأموریت ما",
        paragraphs: [
          "ما باور داریم هر حیوان خانگی شایسته تغذیه درست، مراقبت روزانه و محیطی امن است. تیم هدویگ محصولات را بر اساس اصالت، تاریخ انقضا، ترکیبات و نیاز واقعی حیوان انتخاب می‌کند تا خرید شما با اطمینان همراه باشد.",
        ],
      },
      {
        heading: "چرا هدویگ؟",
        paragraphs: [
          "تنوع بالا، قیمت شفاف، ارسال سریع و پشتیبانی پاسخ‌گو چهار ستون تجربه خرید در هدویگ هستند.",
        ],
        bullets: [
          "ضمانت اصالت و سلامت کالا",
          "ارسال ۲ ساعته در تهران و ارسال سریع به سراسر ایران",
          "مشاوره تخصصی انتخاب غذا و لوازم",
          "بسته‌بندی ایمن و امکان پیگیری سفارش",
        ],
      },
      {
        heading: "ارزش‌های ما",
        paragraphs: [
          "شفافیت در اطلاعات محصول، احترام به حیوانات و مسئولیت‌پذیری در قبال مشتری، تصمیم‌های روزانه ما را شکل می‌دهد. اگر پیشنهادی برای بهتر شدن هدویگ دارید، خوشحال می‌شویم بشنویم.",
        ],
      },
    ],
  },
  contact: {
    title: "تماس با ما",
    description:
      "راه‌های ارتباط با پشتیبانی هدویگ؛ شماره تماس، ایمیل و ساعات پاسخ‌گویی.",
    intro:
      "تیم پشتیبانی هدویگ آماده پاسخ به سؤال‌های شما درباره محصولات، سفارش‌ها و فرآیند ارسال است. پیش از تماس، شماره سفارش خود را آماده داشته باشید تا سریع‌تر راهنمایی شوید.",
    contact: true,
    sections: [
      {
        heading: "پشتیبانی سفارش‌ها",
        paragraphs: [
          "برای پیگیری سفارش، تغییر آدرس یا گزارش مشکل در ارسال، از طریق شماره تماس یا ایمیل با ما در ارتباط باشید. پاسخ‌گویی در روزهای کاری انجام می‌شود.",
        ],
      },
      {
        heading: "همکاری با هدویگ",
        paragraphs: [
          "برندها و تأمین‌کنندگان معتبر می‌توانند برای معرفی محصولات و همکاری تجاری با ما تماس بگیرند. لطفاً معرفی کوتاه برند و فهرست محصولات را ایمیل کنید.",
        ],
      },
    ],
  },
  faq: {
    title: "پرسش‌های متداول",
    description:
      "پاسخ سؤال‌های رایج درباره ثبت سفارش، ارسال، پرداخت و بازگرداندن کالا در پت شاپ هدویگ.",
    intro:
      "پاسخ پرتکرارترین سؤال‌های مشتریان هدویگ را اینجا جمع کرده‌ایم. اگر پاسخ خود را پیدا نکردید، با پشتیبانی تماس بگیرید.",
    sections: [
      {
        id: "order",
        heading: "نحوه ثبت سفارش",
        paragraphs: [
          "محصول موردنظر را به سبد خرید اضافه کنید، آدرس و شیوه ارسال را انتخاب کنید و سپس پرداخت را تکمیل کنید. پس از ثبت سفارش، شماره پیگیری برای شما ارسال می‌شود.",
        ],
      },
      {
        id: "shipping",
        heading: "رویه ارسال سفارش",
        paragraphs: [
          "سفارش‌های تهران در صورت ثبت قبل از ساعت ۱۴:۰۰، در همان روز یا روز کاری بعد ارسال می‌شوند. برای سایر شهرها زمان تحویل بسته به پست پیشتاز یا تیپاکس بین ۱ تا ۴ روز کاری است.",
        ],
      },
      {
        id: "payment",
        heading: "شیوه‌های پرداخت",
        paragraphs: [
          "پرداخت آنلاین از طریق درگاه امن زرین‌پال و کارت‌های عضو شتاب انجام می‌شود. هیچ اطلاعات کارت بانکی در سرورهای هدویگ ذخیره نمی‌شود.",
        ],
      },
      {
        id: "returns",
        heading: "بازگرداندن کالا",
        paragraphs: [
          "کالاهای غیرخوراکی در صورت باز نشدن بسته‌بندی تا ۷ روز قابل بازگشت هستند. برای محصولات غذایی، به دلیل مسائل بهداشتی، بازگشت فقط در صورت مغایرت یا آسیب‌دیدگی پذیرفته می‌شود.",
        ],
      },
    ],
  },
  terms: {
    title: "قوانین و مقررات",
    description: "شرایط استفاده از وب‌سایت و خدمات پت شاپ آنلاین هدویگ.",
    intro:
      "استفاده از خدمات هدویگ به معنای پذیرش قوانین زیر است. این قوانین برای حفظ حقوق مشتریان و ارائه خدمات شفاف تدوین شده‌اند.",
    sections: [
      {
        heading: "ثبت سفارش و قیمت‌ها",
        paragraphs: [
          "قیمت‌ها و موجودی محصولات ممکن است بدون اطلاع قبلی تغییر کنند. سفارش پس از تأیید پرداخت نهایی می‌شود و در صورت اتمام موجودی، مبلغ به‌صورت کامل بازگردانده می‌شود.",
        ],
      },
      {
        heading: "مسئولیت محتوا",
        paragraphs: [
          "اطلاعات محصولات برای راهنمایی انتخاب ارائه شده و جایگزین توصیه دامپزشک نیست. در صورت وجود بیماری یا رژیم خاص، پیش از خرید با دامپزشک مشورت کنید.",
        ],
      },
      {
        heading: "استفاده از سایت",
        paragraphs: [
          "استفاده از تصاویر، متن‌ها و اطلاعات هدویگ بدون اجازه کتبی مجاز نیست. هرگونه سوءاستفاده از خدمات سایت پیگرد قانونی دارد.",
        ],
      },
    ],
  },
  privacy: {
    title: "حریم خصوصی",
    description:
      "نحوه جمع‌آوری، استفاده و محافظت از اطلاعات شخصی کاربران در پت شاپ هدویگ.",
    intro:
      "حریم خصوصی شما برای ما مهم است. این صفحه توضیح می‌دهد چه اطلاعاتی جمع‌آوری می‌شود و چگونه از آن محافظت می‌کنیم.",
    sections: [
      {
        heading: "اطلاعاتی که جمع‌آوری می‌کنیم",
        paragraphs: [
          "برای پردازش سفارش، اطلاعاتی مانند نام، شماره تماس، آدرس و کد پستی را دریافت می‌کنیم. اطلاعات پرداخت مستقیماً در درگاه بانکی وارد می‌شود و در اختیار هدویگ قرار نمی‌گیرد.",
        ],
      },
      {
        heading: "استفاده از اطلاعات",
        paragraphs: [
          "اطلاعات شما برای ارسال سفارش، پشتیبانی، اطلاع‌رسانی وضعیت سفارش و بهبود تجربه خرید استفاده می‌شود. اطلاعات شما بدون رضایت به اشخاص ثالث فروخته نمی‌شود.",
        ],
      },
      {
        heading: "امنیت",
        paragraphs: [
          "ارتباط شما با سایت از طریق HTTPS رمزنگاری می‌شود. دسترسی به اطلاعات سفارش‌ها محدود به کارکنان مجاز است.",
        ],
      },
    ],
  },
  app: {
    title: "اپلیکیشن هدویگ",
    description:
      "به‌زودی اپلیکیشن موبایل هدویگ برای خرید سریع‌تر و پیگیری آسان سفارش‌ها.",
    intro:
      "نسخه موبایل هدویگ در حال آماده‌سازی است. با اپلیکیشن هدویگ می‌توانید سریع‌تر خرید کنید، سفارش‌ها را پیگیری کنید و از تخفیف‌های اختصاصی باخبر شوید.",
    sections: [
      {
        heading: "به‌زودی",
        paragraphs: [
          "برای اطلاع از زمان انتشار اپلیکیشن، شماره موبایل خود را در بخش خبرنامه فوتر ثبت کنید یا صفحه اینستاگرام هدویگ را دنبال کنید.",
        ],
      },
      {
        heading: "امکانات نسخه موبایل",
        paragraphs: [
          "خرید سریع، ذخیره آدرس‌ها، پیگیری لحظه‌ای سفارش و پیشنهادهای شخصی‌سازی‌شده از امکانات نسخه موبایل خواهد بود.",
        ],
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/info/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const page = pages[slug];

  if (!page) {
    return { title: "صفحه پیدا نشد", robots: { index: false } };
  }

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/info/${slug}` },
  };
}

export default async function InfoPage(props: PageProps<"/info/[slug]">) {
  const { slug } = await props.params;
  const page = pages[slug];

  if (!page) notFound();

  const breadcrumbs = [
    { name: "پت شاپ هدویگ", href: "/" },
    { name: page.title },
  ];

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={breadcrumbs} />

      <div className="mt-4 grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav
            aria-label="فهرست مطالب"
            className="card-surface sticky top-32 p-4"
          >
            <p className="text-xs font-bold text-ink">در این صفحه</p>
            <ul className="mt-3 space-y-2">
              {page.sections.map((section, index) => (
                <li key={section.heading}>
                  <a
                    href={`#${section.id ?? `section-${index}`}`}
                    className="text-[11px] text-muted transition hover:text-primary"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="card-surface p-5 sm:p-7">
          <h1 className="text-xl font-bold text-ink sm:text-2xl">
            {page.title}
          </h1>
          <p className="mt-3 text-xs leading-7 text-muted">{page.intro}</p>

          {page.contact ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <a
                href="tel:+989102253422"
                className="flex items-center gap-2 rounded-xl bg-surface p-3 text-xs text-ink transition hover:bg-primary-ghost"
              >
                <PhoneIcon size={20} className="text-primary" />
                <span>
                  <span className="block text-[10px] text-subtle">
                    شماره تماس
                  </span>
                  ۰۹۱۰۲۲۵۳۴۲۲
                </span>
              </a>
              <a
                href="mailto:hedwig@gmail.com"
                className="flex items-center gap-2 rounded-xl bg-surface p-3 text-xs text-ink transition hover:bg-primary-ghost"
              >
                <MailIcon size={20} className="text-primary" />
                <span>
                  <span className="block text-[10px] text-subtle">ایمیل</span>
                  hedwig@gmail.com
                </span>
              </a>
              <div className="flex items-center gap-2 rounded-xl bg-surface p-3 text-xs text-ink">
                <ClockIcon size={20} className="text-primary" />
                <span>
                  <span className="block text-[10px] text-subtle">
                    ساعات پاسخ‌گویی
                  </span>
                  شنبه تا چهارشنبه ۸ تا ۱۶
                </span>
              </div>
            </div>
          ) : null}

          <div className="mt-6 space-y-7">
            {page.sections.map((section, index) => (
              <section
                key={section.heading}
                id={section.id ?? `section-${index}`}
                className="scroll-mt-32"
              >
                <h2 className="text-sm font-bold text-ink">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 30)}
                    className="mt-2 text-xs leading-7 text-muted"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="rounded-lg bg-surface px-3 py-2 text-[11px] text-muted"
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
            <p className="text-[11px] text-subtle">
              نیاز به راهنمایی بیشتری دارید؟
            </p>
            <Link href="/info/contact" className={buttonClass("outline", "sm")}>
              تماس با پشتیبانی
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
