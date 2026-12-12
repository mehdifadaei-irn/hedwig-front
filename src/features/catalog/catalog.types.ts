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

export type CategoryFilter = CategoryId | "all";

export type SortKey =
  | "popular"
  | "newest"
  | "cheapest"
  | "expensive"
  | "discount";
