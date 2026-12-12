import type { DefaultSession } from "next-auth";
import type { AuthMode } from "@/features/auth/auth.types";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      phone?: string;
      firstName?: string;
      lastName?: string;
      mode?: AuthMode;
    } & DefaultSession["user"];
  }

  interface User {
    phone?: string;
    firstName?: string;
    lastName?: string;
    mode?: AuthMode;
  }
}
