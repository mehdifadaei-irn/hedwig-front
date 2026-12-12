/**
 * Mock authentication data.
 *
 * These values exist only until the backend OTP service is connected.
 * Remove the demo hint and the hardcoded OTP when `HEDWIG_API_URL` is live.
 */
export const DEMO_ACCOUNT = {
  phone: "09367404731",
  otp: "123456",
  firstName: "رمضان",
  lastName: "محمدگلی",
  email: "ramazan@example.com",
} as const;

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;
