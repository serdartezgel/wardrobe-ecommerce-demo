import type { CheckoutData } from "@/lib/db/queries/checkout.queries";

export type CheckoutFormValues = {
  addressMode: "saved" | "new";
  savedAddressId: string;
  shippingTierId: string;
  newAddress: {
    label: string;
    line1: string;
    line2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
};

export type CheckoutStep = "address" | "shipping" | "payment";

export type CheckoutFormData = CheckoutData;
