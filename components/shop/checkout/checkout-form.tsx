"use client";
"use no memo";

import { useMemo, useState, useTransition } from "react";
import { CheckoutElementsProvider } from "@stripe/react-stripe-js/checkout";
import { loadStripe } from "@stripe/stripe-js";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, ArrowRightIcon, LockIcon } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { createCheckoutOrder } from "@/lib/db/actions/checkout.action";
import type { CheckoutData } from "@/lib/db/queries/checkout.queries";
import {
  checkoutFormSchema,
  type CreateCheckoutOrderInput,
} from "@/lib/validations/checkout.validation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { AddressStep } from "@/components/shop/checkout/address-step";
import { OrderSummary } from "@/components/shop/checkout/order-summary";
import { PaymentStep } from "@/components/shop/checkout/payment-step";
import { ShippingStep } from "@/components/shop/checkout/shipping-step";
import type {
  CheckoutFormValues,
  CheckoutStep,
} from "@/components/shop/checkout/types";
import { cn } from "@/lib/utils/index";

interface CheckoutFormProps {
  checkout: CheckoutData;
  publishableKey: string | null;
}

const steps: Array<{ id: CheckoutStep; label: string }> = [
  { id: "address", label: "Address" },
  { id: "shipping", label: "Shipping" },
  { id: "payment", label: "Review & Pay" },
];

export function CheckoutForm({ checkout, publishableKey }: CheckoutFormProps) {
  const [step, setStep] = useState<CheckoutStep>("address");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const stripePromise = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    [publishableKey]
  );
  const defaultAddressId =
    checkout.addresses.find((address) => address.isDefault)?.id ??
    checkout.addresses[0]?.id ??
    "";
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      addressMode: defaultAddressId ? "saved" : "new",
      savedAddressId: defaultAddressId,
      shippingTierId: checkout.settings.shippingTiers[0]?.id ?? "",
      newAddress: {
        label: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        country: "United States",
      },
    },
  });
  const watchedShippingTierId = useWatch({
    control: form.control,
    name: "shippingTierId",
  });
  const watchedAddressMode = useWatch({
    control: form.control,
    name: "addressMode",
  });
  const watchedSavedAddressId = useWatch({
    control: form.control,
    name: "savedAddressId",
  });
  const selectedShippingTier =
    checkout.settings.shippingTiers.find(
      (tier) => tier.id === watchedShippingTierId
    ) ?? null;

  function resetPayment(): void {
    setClientSecret(null);
    setOrderId(null);
  }

  async function goToShipping(): Promise<void> {
    const mode = form.getValues("addressMode");
    const isValid =
      mode === "saved"
        ? Boolean(form.getValues("savedAddressId"))
        : await form.trigger("newAddress");

    if (!isValid) {
      toast.error("Add a delivery address before continuing.");
      return;
    }

    resetPayment();
    setStep("shipping");
  }

  async function goToPayment(): Promise<void> {
    const isValid = await form.trigger("shippingTierId");

    if (!isValid) {
      toast.error("Select a shipping method before continuing.");
      return;
    }

    resetPayment();
    setStep("payment");
  }

  function buildOrderInput(values: CheckoutFormValues): CreateCheckoutOrderInput {
    return {
      shippingTierId: values.shippingTierId,
      address:
        values.addressMode === "saved"
          ? {
              mode: "saved",
              addressId: values.savedAddressId,
            }
          : {
              mode: "new",
              address: {
                label: values.newAddress.label || undefined,
                line1: values.newAddress.line1,
                line2: values.newAddress.line2 || undefined,
                city: values.newAddress.city,
                state: values.newAddress.state,
                postalCode: values.newAddress.postalCode,
                country: values.newAddress.country,
              },
            },
    };
  }

  function handleCreateOrder(): void {
    if (!publishableKey) {
      toast.error("Stripe publishable key is not configured.");
      return;
    }

    startTransition(async () => {
      const addressMode = form.getValues("addressMode");
      const isValidAddress =
        addressMode === "saved"
          ? Boolean(form.getValues("savedAddressId"))
          : await form.trigger("newAddress");
      const isValidShipping = await form.trigger("shippingTierId");

      if (!isValidAddress || !isValidShipping) {
        toast.error("Complete checkout details before placing the order.");
        return;
      }

      const result = await createCheckoutOrder(buildOrderInput(form.getValues()));

      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      setClientSecret(result.data.clientSecret);
      setOrderId(result.data.orderId);
      window.dispatchEvent(
        new CustomEvent("wardrobe-cart:updated", { detail: result.data.cart })
      );
      toast.success("Order placed. Confirm the payment to finish.");
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {steps.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn(
                "h-9 cursor-pointer rounded-3xl border border-border px-3 text-sm font-medium text-muted-foreground",
                step === item.id && "bg-primary text-primary-foreground"
              )}
              onClick={() => {
                resetPayment();
                setStep(item.id);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === "address"
                ? "Delivery Address"
                : step === "shipping"
                  ? "Shipping Method"
                  : "Review & Pay"}
            </CardTitle>
            <CardDescription>
              {step === "address"
                ? "Choose a saved address or add a new one for this order."
                : step === "shipping"
                  ? "Choose how this order should be delivered."
                  : "Review the order, place it, then confirm payment securely."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {step === "address" && (
              <AddressStep
                addressMode={watchedAddressMode}
                addresses={checkout.addresses}
                control={form.control}
                errors={form.formState.errors}
                savedAddressId={watchedSavedAddressId}
                onAddressModeChange={(mode) => form.setValue("addressMode", mode)}
                onSavedAddressChange={(addressId) =>
                  form.setValue("savedAddressId", addressId)
                }
              />
            )}
            {step === "shipping" && (
              <ShippingStep
                control={form.control}
                shippingTiers={checkout.settings.shippingTiers}
                subtotalCents={checkout.cart.subtotalCents}
              />
            )}
            {step === "payment" && (
              <div className="flex flex-col gap-5">
                <OrderSummary
                  cart={checkout.cart}
                  shippingTier={selectedShippingTier}
                  taxRateBps={checkout.settings.taxRateBps}
                />
                {!clientSecret || !orderId || !stripePromise ? (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-3xl border border-border bg-card p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                          <LockIcon />
                        </div>
                        <div>
                          <h2 className="font-heading text-lg font-semibold text-foreground">
                            Secure payment
                          </h2>
                          <p className="text-sm leading-6 text-muted-foreground">
                            Place the order to validate stock and prepare the
                            secure Stripe payment form.
                          </p>
                        </div>
                      </div>
                    </div>
                    <Button
                      type="button"
                      className="cursor-pointer"
                      disabled={isPending || !publishableKey}
                      onClick={handleCreateOrder}
                    >
                      {isPending ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <LockIcon data-icon="inline-start" />
                      )}
                      Place Order
                    </Button>
                    {!publishableKey && (
                      <p className="text-sm text-destructive">
                        Stripe publishable key is not configured.
                      </p>
                    )}
                  </div>
                ) : (
                  <CheckoutElementsProvider
                    stripe={stripePromise}
                    options={{ clientSecret }}
                    key={clientSecret}
                  >
                    <PaymentStep
                      clientSecret={clientSecret}
                      isPending={isPending}
                      orderId={orderId}
                    />
                  </CheckoutElementsProvider>
                )}
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-5">
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                disabled={step === "address" || isPending}
                onClick={() => {
                  resetPayment();
                  setStep(step === "payment" ? "shipping" : "address");
                }}
              >
                <ArrowLeftIcon data-icon="inline-start" />
                Back
              </Button>
              {step === "address" && (
                <Button
                  type="button"
                  className="cursor-pointer"
                  disabled={isPending}
                  onClick={() => void goToShipping()}
                >
                  Continue
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              )}
              {step === "shipping" && (
                <Button
                  type="button"
                  className="cursor-pointer"
                  disabled={isPending}
                  onClick={() => void goToPayment()}
                >
                  Review Order
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
          <CardDescription>
            {checkout.cart.itemCount === 1
              ? "1 item in your cart"
              : `${checkout.cart.itemCount} items in your cart`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OrderSummary
            cart={checkout.cart}
            shippingTier={selectedShippingTier}
            taxRateBps={checkout.settings.taxRateBps}
          />
        </CardContent>
      </Card>
    </div>
  );
}
