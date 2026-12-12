import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { DEMO_ACCOUNT } from "@/features/auth/auth.constants";
import { getAuthSecret, getMockOtpCode } from "@/features/auth/auth.server";
import { isValidIranMobile, normalizePhone } from "@/features/auth/auth.utils";

function cleanName(value: unknown) {
  return String(value ?? "")
    .trim()
    .slice(0, 40);
}

const nextAuth = NextAuth({
  trustHost: true,
  secret: getAuthSecret(),
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 30,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "OTP",
      credentials: {
        phone: { label: "شماره موبایل", type: "tel" },
        code: { label: "کد تأیید", type: "text" },
        mode: { label: "حالت", type: "text" },
        firstName: { label: "نام", type: "text" },
        lastName: { label: "نام خانوادگی", type: "text" },
        email: { label: "ایمیل", type: "email" },
      },
      authorize(credentials) {
        const phone = normalizePhone(String(credentials?.phone ?? ""));
        const code = String(credentials?.code ?? "").trim();

        if (!isValidIranMobile(phone) || code !== getMockOtpCode()) {
          return null;
        }

        const mode =
          credentials?.mode === "register" ? "register" : ("login" as const);
        const isDemo = phone === DEMO_ACCOUNT.phone;
        const firstName =
          mode === "register"
            ? cleanName(credentials?.firstName)
            : isDemo
              ? DEMO_ACCOUNT.firstName
              : "کاربر";
        const lastName =
          mode === "register"
            ? cleanName(credentials?.lastName)
            : isDemo
              ? DEMO_ACCOUNT.lastName
              : "هدویگ";
        const email =
          cleanName(credentials?.email) || (isDemo ? DEMO_ACCOUNT.email : "");

        if (mode === "register" && (!firstName || !lastName)) {
          return null;
        }

        return {
          id: `mock-${phone}`,
          name: `${firstName} ${lastName}`.trim(),
          email: email || null,
          phone,
          firstName,
          lastName,
          mode,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        if (user.id) token.sub = user.id;
        token.phone = user.phone;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.mode = user.mode;
      }

      if (trigger === "update" && session?.user) {
        token.name = session.user.name ?? token.name;
        token.phone = session.user.phone ?? token.phone;
        token.firstName = session.user.firstName ?? token.firstName;
        token.lastName = session.user.lastName ?? token.lastName;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.phone =
          typeof token.phone === "string" ? token.phone : undefined;
        session.user.firstName =
          typeof token.firstName === "string" ? token.firstName : undefined;
        session.user.lastName =
          typeof token.lastName === "string" ? token.lastName : undefined;
        session.user.mode =
          token.mode === "login" || token.mode === "register"
            ? token.mode
            : undefined;
      }
      return session;
    },
    redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {
        // Fall through to the safe base URL.
      }
      return baseUrl;
    },
  },
});

export const handlers = nextAuth.handlers;
export const auth = nextAuth.auth;
export const signIn = nextAuth.signIn;
export const signOut = nextAuth.signOut;
export const unstable_update = nextAuth.unstable_update;
