export type Address = {
  name: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  notes: string;
};

export type ShippingMethod = "pishtaz" | "tipax";

export type CheckoutData = {
  address: Address;
  shipping: ShippingMethod;
};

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

export function readCheckoutData(): CheckoutData {
  try {
    const raw = window.localStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CheckoutData>;
      if (parsed.address && parsed.shipping) {
        return {
          address: { ...sampleAddress, ...parsed.address },
          shipping: parsed.shipping === "tipax" ? "tipax" : "pishtaz",
        };
      }
    }
  } catch {
    // Ignore malformed or unavailable storage.
  }

  return { address: sampleAddress, shipping: "pishtaz" };
}

export function writeCheckoutData(data: CheckoutData) {
  try {
    window.localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore unavailable storage.
  }
}

export function shippingPrice(method: ShippingMethod) {
  return shippingMethods.find((item) => item.id === method)?.price ?? 0;
}
