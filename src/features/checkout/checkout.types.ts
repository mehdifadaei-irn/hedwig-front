export type Address = {
  name: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  notes: string;
};

export type ShippingMethod = "pishtaz" | "tipax";

export type CheckoutData = {
  address: Address;
  shipping: ShippingMethod;
};
