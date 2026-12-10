export type AccountGender = "female" | "male" | "unspecified";

export type AccountUser = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  nationalId: string;
  birthDate: string;
  gender: AccountGender;
  avatar?: string;
};

export type AccountStats = {
  orders: number;
  favorites: number;
  addresses: number;
};

export type AccountOrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type AccountOrderItem = {
  productId: string;
  slug: string;
  title: string;
  image: string;
  qty: number;
  price: number;
};

export type AccountOrder = {
  id: string;
  date: string;
  time: string;
  status: AccountOrderStatus;
  total: number;
  payment: string;
  address: string;
  items: AccountOrderItem[];
};

export type AccountAddress = {
  id: string;
  title: string;
  recipient: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  isDefault: boolean;
};

export type AccountFavorite = {
  id: string;
  slug: string;
  title: string;
  image: string;
  price: number;
  oldPrice: number;
  stock: number;
};

export type AccountDashboard = {
  user: AccountUser;
  stats: AccountStats;
  recentOrders: AccountOrder[];
  favorites: AccountFavorite[];
};

export type ProfileUpdateInput = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  nationalId: string;
  birthDate: string;
  gender: AccountGender;
};

export type AddressInput = Omit<AccountAddress, "id" | "isDefault"> & {
  isDefault?: boolean;
};

export type AccountTone = "warning" | "info" | "primary" | "success" | "danger";

export const accountOrderStatusMeta: Record<
  AccountOrderStatus,
  { label: string; tone: AccountTone }
> = {
  pending: { label: "در انتظار بررسی", tone: "warning" },
  processing: { label: "در حال پردازش", tone: "info" },
  shipped: { label: "ارسال شده", tone: "primary" },
  delivered: { label: "تحویل شده", tone: "success" },
  cancelled: { label: "لغو شده", tone: "danger" },
};

export const accountOrderFlow: AccountOrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
];

export interface AccountBackend {
  getUser(): Promise<AccountUser>;
  getDashboard(): Promise<AccountDashboard>;
  getOrders(): Promise<AccountOrder[]>;
  getOrder(id: string): Promise<AccountOrder | null>;
  getAddresses(): Promise<AccountAddress[]>;
  getFavorites(): Promise<AccountFavorite[]>;
  updateProfile(input: ProfileUpdateInput): Promise<AccountUser>;
  addAddress(input: AddressInput): Promise<AccountAddress>;
  updateAddress(id: string, input: AddressInput): Promise<AccountAddress>;
  deleteAddress(id: string): Promise<void>;
  setDefaultAddress(id: string): Promise<void>;
  removeFavorite(slug: string): Promise<void>;
}
