export type AdminOrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type AdminProductStatus = "active" | "draft" | "out";
export type AdminReviewStatus = "pending" | "approved" | "rejected";

export type StatusTone =
  | "warning"
  | "info"
  | "primary"
  | "success"
  | "danger"
  | "neutral";

export type AdminProduct = {
  id: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  price: number;
  discount: number;
  stock: number;
  status: AdminProductStatus;
  sku: string;
  sales: number;
  brand: string;
};

export type AdminOrderItem = {
  title: string;
  image: string;
  qty: number;
  price: number;
};

export type AdminOrder = {
  id: string;
  customer: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  total: number;
  status: AdminOrderStatus;
  payment: string;
  address: string;
  postalCode: string;
  items: AdminOrderItem[];
  note: string;
};

export type AdminCustomer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  orders: number;
  spent: number;
  joined: string;
  status: "active" | "blocked";
};

export type AdminReview = {
  id: string;
  author: string;
  product: string;
  productImage: string;
  date: string;
  rating: number;
  body: string;
  status: AdminReviewStatus;
};

export type AdminCategory = {
  id: string;
  title: string;
  slug: string;
  parent: string;
  products: number;
  status: "active" | "hidden";
};

export type AdminBrand = {
  id: string;
  title: string;
  slug: string;
  products: number;
  status: "active" | "hidden";
  logo?: string;
};

export const orderStatusMeta: Record<
  AdminOrderStatus,
  { label: string; tone: StatusTone }
> = {
  pending: { label: "در انتظار بررسی", tone: "warning" },
  processing: { label: "در حال پردازش", tone: "info" },
  shipped: { label: "ارسال شده", tone: "primary" },
  delivered: { label: "تحویل شده", tone: "success" },
  cancelled: { label: "لغو شده", tone: "danger" },
};

export const productStatusMeta: Record<
  AdminProductStatus,
  { label: string; tone: StatusTone }
> = {
  active: { label: "منتشر شده", tone: "success" },
  draft: { label: "پیش‌نویس", tone: "neutral" },
  out: { label: "ناموجود", tone: "danger" },
};

export const reviewStatusMeta: Record<
  AdminReviewStatus,
  { label: string; tone: StatusTone }
> = {
  pending: { label: "در انتظار تأیید", tone: "warning" },
  approved: { label: "تأیید شده", tone: "success" },
  rejected: { label: "رد شده", tone: "danger" },
};

export const orderStatusFlow: AdminOrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
];

export const adminCategoryTitles = [
  "غذای سگ",
  "غذای گربه",
  "کنسرو و غذای تر",
  "تشویقی",
  "اسباب‌بازی",
  "بهداشت و مراقبت",
];

export const adminBrandTitles = [
  "Royal Canin",
  "Soloes",
  "Vitabif",
  "Chested",
  "Josera",
  "Monge",
];
