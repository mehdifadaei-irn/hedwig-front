import {
  CHECKOUT_STORAGE_KEY,
  sampleAddress,
  shippingMethods,
} from "./checkout.constants";
import type { CheckoutData, ShippingMethod } from "./checkout.types";

export function readCheckoutData(): CheckoutData {
  try {
    const raw = window.localStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CheckoutData>;
      if (parsed.address && parsed.shipping) {
        return {
          address: { ...sampleAddress, ...parsed.address },
          shipping: parsed.shipping === "tipax" ? "tipax" : "pishtaz",
        };
      }
    }
  } catch {
    // Ignore malformed or unavailable storage.
  }

  return { address: sampleAddress, shipping: "pishtaz" };
}

export function writeCheckoutData(data: CheckoutData) {
  try {
    window.localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore unavailable storage.
  }
}

export function shippingPrice(method: ShippingMethod) {
  return shippingMethods.find((item) => item.id === method)?.price ?? 0;
}
