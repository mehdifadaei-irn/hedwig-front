export const HERO_SLIDE = {
  image: "/images/banners/hero.png",
  alt: "فروشندگان منتخب پت شاپ هدویگ، خرید قسطی با دیجی‌پی و ارسال ۲۴ ساعته در تهران",
  href: "/products",
};

export const HERO_SLIDES = [1, 2, 3].map((number) => ({
  ...HERO_SLIDE,
  id: `selected-sellers-${number}`,
}));
