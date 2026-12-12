"use server";

import { revalidatePath } from "next/cache";
import { unstable_update } from "@/auth";
import { accountService } from "./account.api";
import type { AddressInput, ProfileUpdateInput } from "./account.types";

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
    try {
      await unstable_update({
        user: {
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          email: input.email,
          name: `${input.firstName} ${input.lastName}`.trim(),
        },
      });
    } catch {
      // The mock profile is still updated even if the session cannot refresh.
    }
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
