import type { Metadata } from "next";
import { ProfileForm } from "@/components/account/profile-form";
import { accountService } from "@/lib/account-service";

export const metadata: Metadata = {
  title: "اطلاعات حساب",
};

export default async function AccountProfilePage() {
  const user = await accountService.getUser();

  return <ProfileForm user={user} />;
}
