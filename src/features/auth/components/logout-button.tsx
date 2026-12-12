"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";
import { LogOutIcon } from "@/shared/components/ui/icons";

export function LogoutButton({ className = "" }: { className?: string }) {
  const [pending, setPending] = useState(false);

  function handleLogout() {
    setPending(true);
    void signOut({ redirectTo: "/" });
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className={className}
    >
      <LogOutIcon size={16} />
      {pending ? "در حال خروج..." : "خروج از حساب کاربری"}
    </button>
  );
}
