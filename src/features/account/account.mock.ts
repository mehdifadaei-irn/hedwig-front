import { auth } from "@/auth";
import type {
  AccountAddress,
  AccountBackend,
  AccountDashboard,
  AccountFavorite,
  AccountOrder,
  AccountUser,
  AddressInput,
  ProfileUpdateInput,
} from "./account.types";

const dog = "/images/products/dog-food-solace.png";
const royal = "/images/products/royal-canin-indoor-bag.png";
const jar = "/images/products/cat-jar-wanpy.png";
const box = "/images/products/cat-box-asoopet.png";

export const demoUser: AccountUser = {
  id: "U-1001",
  firstName: "رمضان",
  lastName: "محمدگلی",
  phone: "09367404731",
  email: "ramazan@example.com",
  nationalId: "0012345678",
  birthDate: "1370/04/12",
  gender: "male",
};

let user: AccountUser = { ...demoUser };

let addresses: AccountAddress[] = [
  {
    id: "ADDR-1",
    title: "خانه",
    recipient: "رمضان محمدگلی",
    phone: "09367404731",
    province: "تهران",
    city: "تهران",
    postalCode: "1234567890",
    address: "خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
    isDefault: true,
  },
  {
    id: "ADDR-2",
    title: "محل کار",
    recipient: "رمضان محمدگلی",
    phone: "09367404731",
    province: "البرز",
    city: "کرج",
    postalCode: "3145678901",
    address: "گوهردشت، بلوار اصلی، ساختمان اداری پارس، طبقه ۳",
    isDefault: false,
  },
];

let favorites: AccountFavorite[] = [
  {
    id: "FAV-1",
    slug: "cat-wet-food-vitabif-tuna",
    title: "کنسرو غذای گربه ویتابیف با طعم تن ماهی",
    image: jar,
    price: 1_680_000,
    oldPrice: 2_050_000,
    stock: 63,
  },
  {
    id: "FAV-2",
    slug: "cat-food-royal-canin-indoor-7",
    title: "غذای خشک گربه رویال کینین ایندور ۷+",
    image: royal,
    price: 3_250_000,
    oldPrice: 4_100_000,
    stock: 41,
  },
  {
    id: "FAV-3",
    slug: "cat-treat-chestd-box",
    title: "تشویقی و اسباب‌بازی گربه چستد",
    image: box,
    price: 1_250_000,
    oldPrice: 1_500_000,
    stock: 18,
  },
  {
    id: "FAV-4",
    slug: "dog-food-solace-adult",
    title: "غذای خشک سگ بالغ سولوئس ۱۲ کیلوگرمی",
    image: dog,
    price: 4_850_000,
    oldPrice: 5_850_000,
    stock: 24,
  },
  {
    id: "FAV-5",
    slug: "cat-wet-food-salmon-pack",
    title: "کنسرو گربه پرمیوم سالمون ۶ عددی",
    image: jar,
    price: 990_000,
    oldPrice: 1_180_000,
    stock: 47,
  },
  {
    id: "FAV-6",
    slug: "cat-food-royal-canin-sterilised",
    title: "غذای خشک گربه رویال کینین استریلایز",
    image: royal,
    price: 3_450_000,
    oldPrice: 4_200_000,
    stock: 29,
  },
  {
    id: "FAV-7",
    slug: "dog-food-solace-puppy",
    title: "غذای خشک توله سگ سولوئس ۳ کیلوگرمی",
    image: dog,
    price: 3_980_000,
    oldPrice: 4_600_000,
    stock: 35,
  },
  {
    id: "FAV-8",
    slug: "cat-treat-chestd-tower",
    title: "برج بازی و تشویقی گربه چستد",
    image: box,
    price: 1_890_000,
    oldPrice: 2_250_000,
    stock: 15,
  },
];

const orders: AccountOrder[] = [
  {
    id: "254884",
    date: "۱۴۰۵/۱۲/۲۰",
    time: "۱۴:۳۲",
    status: "delivered",
    total: 13_230_000,
    payment: "زرین‌پال",
    address: "تهران، خیابان شهید بهرویسی (کلکدشت) پلاک ۵۸۹",
    items: [
      {
        productId: "P-1",
        slug: "dog-food-solace-adult",
        title: "غذای خشک سگ بالغ سولوئس ۱۲ کیلوگرمی",
        image: dog,
        qty: 2,
        price: 2_480_000,
      },
      {
        productId: "P-2",
        slug: "cat-food-royal-canin-indoor-7",
        title: "غذای خشک گربه رویال کینین ایندور ۷+",
        image: royal,
        qty: 1,
        price: 3_250_000,
      },
      {
        productId: "P-3",
        slug: "cat-wet-food-vitabif-tuna",
        title: "کنسرو گربه ویتابیف تن ماهی",
        image: jar,
        qty: 3,
        price: 1_680_000,
      },
    ],
  },
  {
    id: "14785236",
    date: "۱۴۰۵/۱۲/۲۰",
    time: "۱۱:۰۸",
    status: "processing",
    total: 8_450_000,
    payment: "زرین‌پال",
    address: "تهران، سعادت‌آباد، خیابان بهار، پلاک ۱۲",
    items: [
      {
        productId: "P-4",
        slug: "cat-treat-chestd-box",
        title: "تشویقی و اسباب‌بازی گربه چستد",
        image: box,
        qty: 2,
        price: 1_250_000,
      },
      {
        productId: "P-5",
        slug: "cat-food-royal-canin-sterilised",
        title: "غذای خشک گربه رویال کینین استریلایز",
        image: royal,
        qty: 2,
        price: 3_450_000,
      },
    ],
  },
  {
    id: "14785234",
    date: "۱۴۰۵/۱۲/۱۹",
    time: "۱۰:۲۰",
    status: "shipped",
    total: 6_720_000,
    payment: "زرین‌پال",
    address: "اصفهان، خیابان چهارباغ بالا، کوچه ۱۴",
    items: [
      {
        productId: "P-6",
        slug: "cat-wet-food-vitabif-tuna",
        title: "کنسرو گربه ویتابیف تن ماهی",
        image: jar,
        qty: 2,
        price: 1_680_000,
      },
      {
        productId: "P-7",
        slug: "cat-food-royal-canin-indoor-7",
        title: "غذای خشک گربه رویال کینین ایندور ۷+",
        image: royal,
        qty: 1,
        price: 3_250_000,
      },
    ],
  },
  {
    id: "14785230",
    date: "۱۴۰۵/۱۲/۱۷",
    time: "۰۸:۳۰",
    status: "pending",
    total: 1_250_000,
    payment: "درگاه بانکی",
    address: "تبریز، خیابان امام، پلاک ۵۶",
    items: [
      {
        productId: "P-8",
        slug: "cat-treat-chestd-box",
        title: "تشویقی و اسباب‌بازی گربه چستد",
        image: box,
        qty: 1,
        price: 1_250_000,
      },
    ],
  },
];

function recalcStats() {
  return {
    orders: orders.length,
    favorites: favorites.length,
    addresses: addresses.length,
  };
}

function ensureSingleDefault(nextDefaultId: string) {
  addresses = addresses.map((address) => ({
    ...address,
    isDefault: address.id === nextDefaultId,
  }));
}

/**
 * Until the backend owns the profile, reflect the NextAuth identity in the
 * mock account data so a newly registered user does not see the demo profile.
 */
async function withSessionProfile(base: AccountUser): Promise<AccountUser> {
  try {
    const session = await auth();
    const sessionUser = session?.user;
    if (!sessionUser) return base;

    const firstName = sessionUser.firstName?.trim();
    const lastName = sessionUser.lastName?.trim();

    return {
      ...base,
      firstName: firstName || base.firstName,
      lastName: lastName || base.lastName,
      phone: sessionUser.phone || base.phone,
      email: sessionUser.email || "",
    };
  } catch {
    return base;
  }
}

export class MockAccountBackend implements AccountBackend {
  async getUser(): Promise<AccountUser> {
    return withSessionProfile({ ...user });
  }

  async getDashboard(): Promise<AccountDashboard> {
    return {
      user: await withSessionProfile({ ...user }),
      stats: recalcStats(),
      recentOrders: orders.slice(0, 3).map((order) => ({ ...order })),
      favorites: favorites.slice(0, 8).map((item) => ({ ...item })),
    };
  }

  async getOrders(): Promise<AccountOrder[]> {
    return orders.map((order) => ({ ...order }));
  }

  async getOrder(id: string): Promise<AccountOrder | null> {
    return orders.find((order) => order.id === id) ?? null;
  }

  async getAddresses(): Promise<AccountAddress[]> {
    return addresses.map((address) => ({ ...address }));
  }

  async getFavorites(): Promise<AccountFavorite[]> {
    return favorites.map((item) => ({ ...item }));
  }

  async updateProfile(input: ProfileUpdateInput): Promise<AccountUser> {
    user = { ...user, ...input };
    return withSessionProfile({ ...user });
  }

  async addAddress(input: AddressInput): Promise<AccountAddress> {
    const address: AccountAddress = {
      ...input,
      id: `ADDR-${Date.now()}`,
      isDefault: Boolean(input.isDefault) || addresses.length === 0,
    };
    if (address.isDefault) ensureSingleDefault(address.id);
    addresses = [address, ...addresses];
    return address;
  }

  async updateAddress(
    id: string,
    input: AddressInput,
  ): Promise<AccountAddress> {
    addresses = addresses.map((address) =>
      address.id === id
        ? { ...address, ...input, id, isDefault: address.isDefault }
        : address,
    );
    return addresses.find((address) => address.id === id) as AccountAddress;
  }

  async deleteAddress(id: string): Promise<void> {
    const wasDefault = addresses.find(
      (address) => address.id === id,
    )?.isDefault;
    addresses = addresses.filter((address) => address.id !== id);
    if (wasDefault && addresses.length > 0) {
      addresses[0] = { ...addresses[0], isDefault: true };
    }
  }

  async setDefaultAddress(id: string): Promise<void> {
    ensureSingleDefault(id);
  }

  async removeFavorite(slug: string): Promise<void> {
    favorites = favorites.filter((item) => item.slug !== slug);
  }
}
