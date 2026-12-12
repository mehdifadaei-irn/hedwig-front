export type AuthMode = "login" | "register";

export type AuthStep = "phone" | "otp" | "details";

export type AuthActionResult =
  | {
      ok: true;
      message: string;
      retryAfter?: number;
      devCode?: string;
    }
  | {
      ok: false;
      message: string;
      retryAfter?: number;
    };
