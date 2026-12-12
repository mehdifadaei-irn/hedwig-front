import type { Metadata } from "next";
import { accountService } from "@/features/account";
import { ProfileForm } from "@/features/account/client";

export const metadata: Metadata = {
  title: "اطلاعات حساب",
};

export default async function AccountProfilePage() {
  const user = await accountService.getUser();

  return <ProfileForm user={user} />;
}
