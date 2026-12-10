"use server";

import { revalidatePath } from "next/cache";
import { accountService } from "@/lib/account-service";
import type { AddressInput, ProfileUpdateInput } from "@/lib/account-types";

export type AccountActionResult = {
  ok: boolean;
  message: string;
};

function refreshAccount() {
  revalidatePath("/account");
  revalidatePath("/account/profile");
  revalidatePath("/account/addresses");
  revalidatePath("/account/favorites");
  revalidatePath("/account/orders");
}

export async function updateProfileAction(
  input: ProfileUpdateInput,
): Promise<AccountActionResult> {
  try {
    await accountService.updateProfile(input);
    refreshAccount();
    return { ok: true, message: "اطلاعات حساب با موفقیت ذخیره شد." };
  } catch {
    return { ok: false, message: "ذخیره اطلاعات انجام نشد. دوباره تلاش کنید." };
  }
}

export async function addAddressAction(
  input: AddressInput,
): Promise<AccountActionResult> {
  try {
    await accountService.addAddress(input);
    refreshAccount();
    return { ok: true, message: "آدرس جدید با موفقیت اضافه شد." };
  } catch {
    return { ok: false, message: "افزودن آدرس انجام نشد. دوباره تلاش کنید." };
  }
}

export async function updateAddressAction(
  id: string,
  input: AddressInput,
): Promise<AccountActionResult> {
  try {
    await accountService.updateAddress(id, input);
    refreshAccount();
    return { ok: true, message: "آدرس با موفقیت ویرایش شد." };
  } catch {
    return { ok: false, message: "ویرایش آدرس انجام نشد. دوباره تلاش کنید." };
  }
}

export async function deleteAddressAction(
  id: string,
): Promise<AccountActionResult> {
  try {
    await accountService.deleteAddress(id);
    refreshAccount();
    return { ok: true, message: "آدرس حذف شد." };
  } catch {
    return { ok: false, message: "حذف آدرس انجام نشد." };
  }
}

export async function setDefaultAddressAction(
  id: string,
): Promise<AccountActionResult> {
  try {
    await accountService.setDefaultAddress(id);
    refreshAccount();
    return { ok: true, message: "آدرس پیش‌فرض تغییر کرد." };
  } catch {
    return { ok: false, message: "تغییر آدرس پیش‌فرض انجام نشد." };
  }
}

export async function removeFavoriteAction(
  slug: string,
): Promise<AccountActionResult> {
  try {
    await accountService.removeFavorite(slug);
    refreshAccount();
    return { ok: true, message: "محصول از علاقه‌مندی‌ها حذف شد." };
  } catch {
    return { ok: false, message: "حذف از علاقه‌مندی‌ها انجام نشد." };
  }
}
