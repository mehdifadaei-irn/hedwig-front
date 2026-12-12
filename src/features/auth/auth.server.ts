import { DEMO_ACCOUNT } from "./auth.constants";

/** Server-only helpers for the mock credentials provider. */
export function getMockOtpCode() {
  return process.env.MOCK_OTP_CODE ?? DEMO_ACCOUNT.otp;
}

export function getAuthSecret() {
  return (
    process.env.AUTH_SECRET ??
    "hedwig-local-development-secret-change-before-deploy"
  );
}
