import type { Address } from "./checkout.types";

export const CHECKOUT_STORAGE_KEY = "hedwig:checkout:v1";

export const sampleAddress: Address = {
  name: "کاربر هدویگ",
  phone: "09102253422",
  province: "تهران",
  city: "تهران",
  postalCode: "1234567890",
  address: "خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
  notes: "",
};

export const shippingMethods = [
  {
    id: "pishtaz" as const,
    title: "ارسال با پست پیشتاز",
    description: "تحویل ۲ تا ۴ روز کاری",
    price: 199_000,
  },
  {
    id: "tipax" as const,
    title: "ارسال با پست تیپاکس",
    description: "تحویل ۱ تا ۲ روز کاری",
    price: 259_000,
  },
];

export const provinces = [
  "تهران",
  "البرز",
  "اصفهان",
  "خراسان رضوی",
  "فارس",
  "آذربایجان شرقی",
  "آذربایجان غربی",
  "گیلان",
  "مازندران",
  "خوزستان",
  "کرمان",
  "یزد",
  "قم",
  "مرکزی",
  "همدان",
  "کرمانشاه",
  "سیستان و بلوچستان",
  "هرمزگان",
  "بوشهر",
  "گلستان",
];
