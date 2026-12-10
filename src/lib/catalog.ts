export type CategoryId = "dog" | "cat" | "bird" | "fish" | "small-pet" | "care";

export type ProductBadge = "پیشنهاد ویژه" | "جدید" | "پرفروش";

export type ProductImage = {
  src: string;
  alt: string;
};

export type ProductSpec = {
  label: string;
  value: string;
};

export type ProductReview = {
  author: string;
  date: string;
  body: string;
  likes: number;
  dislikes: number;
};

export type Product = {
  slug: string;
  title: string;
  shortTitle: string;
  brand: string;
  category: CategoryId;
  categoryLabel: string;
  price: number;
  oldPrice: number;
  images: ProductImage[];
  badge?: ProductBadge;
  special?: boolean;
  bestseller?: boolean;
  rating: number;
  reviewCount: number;
  stock: number;
  shortDescription: string;
  description: string;
  features: ProductSpec[];
  specs: ProductSpec[];
  reviews: ProductReview[];
  tags: string[];
};

export type Category = {
  id: CategoryId;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  href: string;
};

const commonDescription =
  "غذای کامل و متعادل هدویگ با فرمولاسیون تخصصی، ترکیبی از پروتئین‌های باکیفیت، ویتامین‌ها و مواد معدنی ضروری است که به حفظ سلامت پوست، درخشندگی مو، تقویت استخوان‌ها و بهبود عملکرد گوارش کمک می‌کند. این محصول در بسته‌بندی بهداشتی و مقاوم عرضه می‌شود و برای استفاده روزانه حیوان خانگی شما مناسب است.";

const commonReviews: ProductReview[] = [
  {
    author: "کاربر هدویگ",
    date: "۱۶ مرداد ۱۴۰۵",
    body: "کیفیت محصول عالی بود و دقیقاً مطابق تصاویر سایت به دستم رسید. بسته‌بندی سالم و ارسال سریع بود. حیوان خانگی من خیلی راحت با آن کنار آمد و از همان روز اول با اشتها می‌خورد.",
    likes: 8,
    dislikes: 3,
  },
  {
    author: "سارا محمدی",
    date: "۱۲ مرداد ۱۴۰۵",
    body: "قیمت نسبت به کیفیت بسیار مناسب است. بعد از چند هفته استفاده، تغییر واضحی در وضعیت پوست و موی گربه‌ام دیدم. پشتیبانی سایت هم در انتخاب محصول خیلی کمک کرد.",
    likes: 5,
    dislikes: 0,
  },
  {
    author: "امیر رضایی",
    date: "۸ مرداد ۱۴۰۵",
    body: "ارسال در تهران کمتر از ۲۴ ساعت انجام شد. محصول اصل و دارای تاریخ انقضای مناسب بود. حتماً دوباره از هدویگ خرید می‌کنم و به دوستانم هم پیشنهاد دادم.",
    likes: 11,
    dislikes: 1,
  },
];

export const categories: Category[] = [
  {
    id: "dog",
    title: "سگ",
    subtitle: "غذا، تشویقی و لوازم",
    image: "/images/categories/dog.svg",
    imageAlt: "تصویر دسته‌بندی محصولات سگ",
    href: "/products?category=dog",
  },
  {
    id: "cat",
    title: "گربه",
    subtitle: "غذا، کنسرو و اسباب‌بازی",
    image: "/images/categories/cat.svg",
    imageAlt: "تصویر دسته‌بندی محصولات گربه",
    href: "/products?category=cat",
  },
  {
    id: "bird",
    title: "پرندگان",
    subtitle: "دانه، قفس و لوازم",
    image: "/images/categories/bird.svg",
    imageAlt: "تصویر دسته‌بندی محصولات پرندگان",
    href: "/products?category=bird",
  },
  {
    id: "dog",
    title: "سگ",
    subtitle: "سلامت و مراقبت",
    image: "/images/categories/dog.svg",
    imageAlt: "تصویر دسته‌بندی مراقبت از سگ",
    href: "/products?category=dog",
  },
  {
    id: "cat",
    title: "گربه",
    subtitle: "بهداشت و مراقبت",
    image: "/images/categories/cat.svg",
    imageAlt: "تصویر دسته‌بندی مراقبت از گربه",
    href: "/products?category=cat",
  },
  {
    id: "bird",
    title: "پرندگان",
    subtitle: "تغذیه تخصصی",
    image: "/images/categories/bird.svg",
    imageAlt: "تصویر دسته‌بندی تغذیه پرندگان",
    href: "/products?category=bird",
  },
];

const dogImage: ProductImage = {
  src: "/images/products/dog-food-solace.png",
  alt: "غذای خشک سگ بالغ سولوئس مدل Small Adult Dog",
};

const royalImage: ProductImage = {
  src: "/images/products/royal-canin-indoor-bag.png",
  alt: "غذای خشک گربه رویال کینین مدل ایندور بالای ۷ سال",
};

const jarImage: ProductImage = {
  src: "/images/products/cat-jar-wanpy.png",
  alt: "کنسرو غذای گربه با طعم تن ماهی",
};

const boxImage: ProductImage = {
  src: "/images/products/cat-box-asoopet.png",
  alt: "تشویقی و اسباب‌بازی گربه چستد",
};

export const products: Product[] = [
  {
    slug: "dog-food-solace-adult",
    title: "غذای خشک سگ بالغ سولوئس مدل Small Adult Dog وزن ۱۲ کیلوگرم",
    shortTitle: "غذای خشک سگ بالغ سولوئس ۱۲ کیلوگرمی",
    brand: "Soloes",
    category: "dog",
    categoryLabel: "غذای سگ",
    price: 4_850_000,
    oldPrice: 5_850_000,
    images: [
      dogImage,
      {
        src: "/images/products/dog-food-solace-top.png",
        alt: "نمای نزدیک برچسب و تصویر سگ روی بسته غذای خشک سگ سولوئس",
      },
      {
        src: "/images/products/dog-food-solace-bottom.png",
        alt: "مزایای تغذیه‌ای و وزن بسته غذای خشک سگ سولوئس",
      },
    ],
    badge: "پیشنهاد ویژه",
    special: true,
    bestseller: true,
    rating: 4.8,
    reviewCount: 126,
    stock: 24,
    shortDescription:
      "غذای خشک کامل و متعادل برای سگ‌های بالغ نژاد کوچک، غنی از پروتئین باکیفیت و حاوی ویتامین‌های ضروری برای سلامت پوست، مو و مفاصل.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "خشک و ترد" },
      { label: "مواد مغذی", value: "ویتامین A، E و پروتئین" },
      { label: "فواید محصول", value: "سلامت پوست، مو و مفاصل" },
      { label: "رده سنی", value: "سگ بالغ" },
    ],
    specs: [
      { label: "برند", value: "سولوئس" },
      { label: "وزن بسته", value: "۱۲ کیلوگرم" },
      { label: "رده سنی", value: "سگ بالغ" },
      { label: "اندازه نژاد", value: "کوچک" },
      { label: "شکل محصول", value: "خشک" },
      { label: "کشور سازنده", value: "ایران" },
      { label: "تاریخ انقضا", value: "۱۲ ماه از تاریخ تولید" },
      { label: "شرایط نگهداری", value: "دور از نور مستقیم و رطوبت" },
    ],
    reviews: commonReviews,
    tags: ["غذای خشک", "سگ بالغ", "نژاد کوچک", "سولوئس"],
  },
  {
    slug: "cat-food-royal-canin-indoor-7",
    title: "غذای خشک گربه رویال کینین مدل ایندور بالای ۷ سال وزن ۱.۵ کیلوگرم",
    shortTitle: "غذای خشک گربه رویال کینین ایندور ۷+",
    brand: "Royal Canin",
    category: "cat",
    categoryLabel: "غذای گربه",
    price: 3_250_000,
    oldPrice: 4_100_000,
    images: [royalImage],
    badge: "پیشنهاد ویژه",
    special: true,
    bestseller: true,
    rating: 4.9,
    reviewCount: 214,
    stock: 41,
    shortDescription:
      "فرمولاسیون اختصاصی برای گربه‌های بالای ۷ سال با ترکیباتی که به سلامت کلیه‌ها، مفاصل و درخشندگی مو کمک می‌کند.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "خشک" },
      { label: "مواد مغذی", value: "پروتئین، فسفر و آنتی‌اکسیدان" },
      { label: "فواید محصول", value: "سلامت کلیه و مفاصل" },
      { label: "رده سنی", value: "بالای ۷ سال" },
    ],
    specs: [
      { label: "برند", value: "رویال کینین" },
      { label: "وزن بسته", value: "۱.۵ کیلوگرم" },
      { label: "رده سنی", value: "گربه بالای ۷ سال" },
      { label: "شکل محصول", value: "خشک" },
      { label: "کشور سازنده", value: "فرانسه" },
      { label: "شرایط نگهداری", value: "دور از نور مستقیم و رطوبت" },
    ],
    reviews: commonReviews,
    tags: ["غذای خشک", "گربه", "رویال کینین", "ایندور"],
  },
  {
    slug: "cat-wet-food-vitabif-tuna",
    title: "کنسرو غذای گربه ویتابیف با طعم تن ماهی، بسته ۱۲ عددی",
    shortTitle: "کنسرو گربه ویتابیف تن ماهی ۱۲ عددی",
    brand: "Vitabif",
    category: "cat",
    categoryLabel: "کنسرو گربه",
    price: 1_680_000,
    oldPrice: 2_050_000,
    images: [jarImage],
    badge: "پیشنهاد ویژه",
    special: true,
    rating: 4.6,
    reviewCount: 88,
    stock: 63,
    shortDescription:
      "کنسرو خوش‌طعم و مغذی با گوشت تن ماهی، مناسب برای گربه‌های بالغ و حاوی رطوبت کافی برای حفظ سلامت urinary.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "ژله‌ای و نرم" },
      { label: "مواد مغذی", value: "گوشت تن ماهی و تورین" },
      { label: "فواید محصول", value: "آبرسانی و سلامت گوارش" },
      { label: "تعداد", value: "۱۲ عدد" },
    ],
    specs: [
      { label: "برند", value: "ویتابیف" },
      { label: "وزن هر عدد", value: "۸۵ گرم" },
      { label: "تعداد در بسته", value: "۱۲ عدد" },
      { label: "طعم", value: "تن ماهی" },
      { label: "رده سنی", value: "گربه بالغ" },
      { label: "کشور سازنده", value: "تایلند" },
    ],
    reviews: commonReviews,
    tags: ["کنسرو", "گربه", "تن ماهی", "ویتابیف"],
  },
  {
    slug: "cat-treat-chestd-box",
    title: "تشویقی و اسباب‌بازی گربه چستد مدل بازی و سلامت، بسته اقتصادی",
    shortTitle: "تشویقی و اسباب‌بازی گربه چستد",
    brand: "Chested",
    category: "cat",
    categoryLabel: "تشویقی گربه",
    price: 1_250_000,
    oldPrice: 1_500_000,
    images: [boxImage],
    badge: "جدید",
    special: true,
    rating: 4.5,
    reviewCount: 42,
    stock: 18,
    shortDescription:
      "ترکیبی از تشویقی مغذی و اسباب‌بازی تعاملی برای گربه‌های کنجکاو؛ مناسب برای بازی، تحرک و تقویت غریزه شکار.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "ترد و خوش‌طعم" },
      { label: "مواد مغذی", value: "پروتئین و ویتامین B" },
      { label: "فواید محصول", value: "تحرک و کاهش استرس" },
      { label: "رده سنی", value: "همه سنین" },
    ],
    specs: [
      { label: "برند", value: "چستد" },
      { label: "وزن بسته", value: "۴۰۰ گرم" },
      { label: "نوع محصول", value: "تشویقی و اسباب‌بازی" },
      { label: "رده سنی", value: "همه سنین" },
      { label: "کشور سازنده", value: "چین" },
    ],
    reviews: commonReviews,
    tags: ["تشویقی", "اسباب‌بازی", "گربه", "چستد"],
  },
  {
    slug: "dog-food-solace-puppy",
    title: "غذای خشک سگ توله سولوئس مدل Puppy Starter وزن ۳ کیلوگرم",
    shortTitle: "غذای خشک توله سگ سولوئس ۳ کیلوگرمی",
    brand: "Soloes",
    category: "dog",
    categoryLabel: "غذای توله سگ",
    price: 3_980_000,
    oldPrice: 4_600_000,
    images: [dogImage],
    badge: "پیشنهاد ویژه",
    special: true,
    rating: 4.7,
    reviewCount: 67,
    stock: 35,
    shortDescription:
      "غذای خشک ویژه توله‌سگ‌ها با کلسیم و فسفر متعادل برای رشد استخوان‌ها و تقویت سیستم ایمنی.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "خشک و کوچک" },
      { label: "مواد مغذی", value: "کلسیم، فسفر و DHA" },
      { label: "فواید محصول", value: "رشد استخوان و ایمنی" },
      { label: "رده سنی", value: "توله سگ" },
    ],
    specs: [
      { label: "برند", value: "سولوئس" },
      { label: "وزن بسته", value: "۳ کیلوگرم" },
      { label: "رده سنی", value: "توله سگ" },
      { label: "شکل محصول", value: "خشک" },
      { label: "کشور سازنده", value: "ایران" },
    ],
    reviews: commonReviews,
    tags: ["غذای خشک", "توله سگ", "سولوئس"],
  },
  {
    slug: "cat-food-royal-canin-sterilised",
    title: "غذای خشک گربه رویال کینین مدل استریلایز ۳۷ وزن ۲ کیلوگرم",
    shortTitle: "غذای خشک گربه رویال کینین استریلایز",
    brand: "Royal Canin",
    category: "cat",
    categoryLabel: "غذای گربه",
    price: 3_450_000,
    oldPrice: 4_200_000,
    images: [royalImage],
    badge: "پرفروش",
    special: true,
    bestseller: true,
    rating: 4.8,
    reviewCount: 153,
    stock: 29,
    shortDescription:
      "فرمول ویژه گربه‌های استریل‌شده با کنترل وزن، حفظ توده عضلانی و کاهش خطر تشکیل سنگ‌های ادراری.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "خشک" },
      { label: "مواد مغذی", value: "L-کارنیتین و فیبر" },
      { label: "فواید محصول", value: "کنترل وزن و سلامت urinary" },
      { label: "رده سنی", value: "گربه بالغ" },
    ],
    specs: [
      { label: "برند", value: "رویال کینین" },
      { label: "وزن بسته", value: "۲ کیلوگرم" },
      { label: "رده سنی", value: "گربه بالغ" },
      { label: "شکل محصول", value: "خشک" },
      { label: "کشور سازنده", value: "فرانسه" },
    ],
    reviews: commonReviews,
    tags: ["غذای خشک", "گربه", "استریلایز", "رویال کینین"],
  },
  {
    slug: "dog-solace-dental-bundle",
    title:
      "پکیج غذای خشک سگ بالغ سولوئس ۱۲ کیلوگرمی همراه با تشویقی دنتال ضد پلاک",
    shortTitle: "پکیج غذای سگ سولوئس + تشویقی دنتال",
    brand: "Soloes",
    category: "dog",
    categoryLabel: "پکیج سگ",
    price: 5_250_000,
    oldPrice: 6_300_000,
    images: [dogImage],
    badge: "پیشنهاد ویژه",
    special: true,
    bestseller: true,
    rating: 4.7,
    reviewCount: 96,
    stock: 52,
    shortDescription:
      "پکیج اقتصادی شامل غذای خشک کامل سگ بالغ سولوئس و تشویقی دنتال ژلاتینی برای سلامت دندان و لثه.",
    description: commonDescription,
    features: [
      { label: "شامل", value: "غذای خشک ۱۲ کیلوگرمی + تشویقی دنتال" },
      { label: "بافت", value: "خشک و ترد" },
      { label: "فواید محصول", value: "تغذیه کامل و سلامت دندان" },
      { label: "رده سنی", value: "سگ بالغ" },
    ],
    specs: [
      { label: "برند", value: "سولوئس" },
      { label: "وزن غذا", value: "۱۲ کیلوگرم" },
      { label: "تشویقی همراه", value: "۵ عدد دنتال" },
      { label: "رده سنی", value: "سگ بالغ" },
      { label: "کشور سازنده", value: "ایران" },
    ],
    reviews: commonReviews,
    tags: ["پکیج", "غذای خشک", "تشویقی دنتال", "سگ", "سولوئس"],
  },
  {
    slug: "cat-wet-food-salmon-pack",
    title: "کنسرو غذای گربه پرمیوم با طعم سالمون، بسته ۶ عددی",
    shortTitle: "کنسرو گربه پرمیوم سالمون ۶ عددی",
    brand: "Vitabif",
    category: "cat",
    categoryLabel: "کنسرو گربه",
    price: 990_000,
    oldPrice: 1_180_000,
    images: [jarImage],
    rating: 4.4,
    reviewCount: 51,
    stock: 47,
    shortDescription:
      "کنسرو پرمیوم با گوشت سالمون و سس طبیعی، بدون رنگ و طعم مصنوعی و مناسب گربه‌های حساس.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "سس‌دار" },
      { label: "مواد مغذی", value: "سالمون و امگا ۳" },
      { label: "فواید محصول", value: "پوست و موی درخشان" },
      { label: "تعداد", value: "۶ عدد" },
    ],
    specs: [
      { label: "برند", value: "ویتابیف" },
      { label: "وزن هر عدد", value: "۸۵ گرم" },
      { label: "تعداد در بسته", value: "۶ عدد" },
      { label: "طعم", value: "سالمون" },
      { label: "کشور سازنده", value: "تایلند" },
    ],
    reviews: commonReviews,
    tags: ["کنسرو", "گربه", "سالمون"],
  },
  {
    slug: "dog-food-solace-sensitive",
    title: "غذای خشک سگ سولوئس مدل Sensitive Skin وزن ۷ کیلوگرم",
    shortTitle: "غذای خشک سگ سولوئس سنسیتیو",
    brand: "Soloes",
    category: "dog",
    categoryLabel: "غذای سگ",
    price: 4_250_000,
    oldPrice: 5_100_000,
    images: [dogImage],
    badge: "پرفروش",
    bestseller: true,
    rating: 4.6,
    reviewCount: 39,
    stock: 22,
    shortDescription:
      "غذای خشک مخصوص سگ‌های با پوست حساس، حاوی امگا ۳ و ۶ و پروتئین هیدرولیز شده برای کاهش حساسیت.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "خشک" },
      { label: "مواد مغذی", value: "امگا ۳ و ۶" },
      { label: "فواید محصول", value: "کاهش حساسیت پوستی" },
      { label: "رده سنی", value: "سگ بالغ" },
    ],
    specs: [
      { label: "برند", value: "سولوئس" },
      { label: "وزن بسته", value: "۷ کیلوگرم" },
      { label: "رده سنی", value: "سگ بالغ" },
      { label: "شکل محصول", value: "خشک" },
      { label: "کشور سازنده", value: "ایران" },
    ],
    reviews: commonReviews,
    tags: ["غذای خشک", "سگ", "پوست حساس"],
  },
  {
    slug: "cat-treat-chestd-tower",
    title: "برج بازی و تشویقی گربه چستد مدل Tower of Fun",
    shortTitle: "برج بازی و تشویقی گربه چستد",
    brand: "Chested",
    category: "cat",
    categoryLabel: "اسباب‌بازی گربه",
    price: 1_890_000,
    oldPrice: 2_250_000,
    images: [boxImage],
    badge: "جدید",
    bestseller: true,
    rating: 4.3,
    reviewCount: 27,
    stock: 15,
    shortDescription:
      "برج بازی چندطبقه با توپ و سوراخ‌های تعاملی، طراحی‌شده برای افزایش تحرک و سرگرمی گربه در خانه.",
    description: commonDescription,
    features: [
      { label: "جنس", value: "پارچه و پلاستیک مقاوم" },
      { label: "فواید محصول", value: "تحرک و کاهش بی‌حوصلگی" },
      { label: "رده سنی", value: "همه سنین" },
      { label: "نصب", value: "ساده و بدون ابزار" },
    ],
    specs: [
      { label: "برند", value: "چستد" },
      { label: "ابعاد", value: "۳۵ × ۳۵ × ۵۰ سانتی‌متر" },
      { label: "نوع محصول", value: "اسباب‌بازی تعاملی" },
      { label: "رده سنی", value: "همه سنین" },
    ],
    reviews: commonReviews,
    tags: ["اسباب‌بازی", "گربه", "چستد"],
  },
  {
    slug: "dog-food-solace-medium",
    title: "غذای خشک سگ سولوئس مدل Medium Adult وزن ۴ کیلوگرم",
    shortTitle: "غذای خشک سگ سولوئس مدیوم",
    brand: "Soloes",
    category: "dog",
    categoryLabel: "غذای سگ",
    price: 3_950_000,
    oldPrice: 4_750_000,
    images: [dogImage],
    badge: "پرفروش",
    bestseller: true,
    rating: 4.9,
    reviewCount: 181,
    stock: 33,
    shortDescription:
      "غذای خشک کامل برای سگ‌های بالغ نژاد متوسط، حاوی پروتئین باکیفیت و آنتی‌اکسیدان برای حفظ انرژی روزانه.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "خشک و ترد" },
      { label: "مواد مغذی", value: "پروتئین و آنتی‌اکسیدان" },
      { label: "فواید محصول", value: "انرژی و سلامت عمومی" },
      { label: "رده سنی", value: "سگ بالغ" },
    ],
    specs: [
      { label: "برند", value: "سولوئس" },
      { label: "وزن بسته", value: "۴ کیلوگرم" },
      { label: "رده سنی", value: "سگ بالغ" },
      { label: "اندازه نژاد", value: "متوسط" },
      { label: "کشور سازنده", value: "ایران" },
    ],
    reviews: commonReviews,
    tags: ["غذای خشک", "سگ", "سولوئس"],
  },
  {
    slug: "cat-food-royal-canin-kitten",
    title: "غذای خشک گربه رویال کینین مدل Kitten وزن ۲ کیلوگرم",
    shortTitle: "غذای خشک بچه‌گربه رویال کینین",
    brand: "Royal Canin",
    category: "cat",
    categoryLabel: "غذای بچه‌گربه",
    price: 3_650_000,
    oldPrice: 4_350_000,
    images: [royalImage],
    rating: 4.8,
    reviewCount: 132,
    stock: 38,
    shortDescription:
      "غذای خشک ویژه بچه‌گربه‌ها تا ۱۲ ماه با پروتئین بالا و DHA برای رشد مغز و بینایی.",
    description: commonDescription,
    features: [
      { label: "بافت", value: "خشک و کوچک" },
      { label: "مواد مغذی", value: "پروتئین و DHA" },
      { label: "فواید محصول", value: "رشد مغز و ایمنی" },
      { label: "رده سنی", value: "تا ۱۲ ماه" },
    ],
    specs: [
      { label: "برند", value: "رویال کینین" },
      { label: "وزن بسته", value: "۲ کیلوگرم" },
      { label: "رده سنی", value: "بچه‌گربه تا ۱۲ ماه" },
      { label: "شکل محصول", value: "خشک" },
      { label: "کشور سازنده", value: "فرانسه" },
    ],
    reviews: commonReviews,
    tags: ["غذای خشک", "بچه‌گربه", "رویال کینین"],
  },
];

export const productBySlug = new Map(
  products.map((product) => [product.slug, product]),
);

export const specialOffers = products
  .filter((product) => product.special)
  .slice(0, 7);
export const bestSellers = products
  .filter((product) => product.bestseller)
  .slice(0, 8);
export const dogProducts = products
  .filter((product) => product.category === "dog")
  .slice(0, 7);
export const catProducts = products
  .filter((product) => product.category === "cat")
  .slice(0, 7);

export const brands = [
  "Royal Canin",
  "Soloes",
  "Vitabif",
  "Chested",
  "Freshy",
  "Josera",
  "Monge",
  "Winston",
];

export type CatalogProduct = Pick<
  Product,
  | "slug"
  | "title"
  | "shortTitle"
  | "brand"
  | "category"
  | "categoryLabel"
  | "price"
  | "oldPrice"
  | "images"
  | "badge"
  | "rating"
  | "reviewCount"
  | "stock"
  | "tags"
>;

export function toCatalogProduct(product: Product): CatalogProduct {
  return {
    slug: product.slug,
    title: product.title,
    shortTitle: product.shortTitle,
    brand: product.brand,
    category: product.category,
    categoryLabel: product.categoryLabel,
    price: product.price,
    oldPrice: product.oldPrice,
    images: [product.images[0]],
    badge: product.badge,
    rating: product.rating,
    reviewCount: product.reviewCount,
    stock: product.stock,
    tags: product.tags,
  };
}

export function toCatalogProducts(list: Product[]): CatalogProduct[] {
  return list.map(toCatalogProduct);
}

export const catalogProducts: CatalogProduct[] = toCatalogProducts(products);
