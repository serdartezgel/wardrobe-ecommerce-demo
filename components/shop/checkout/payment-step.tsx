"use client";

import { useState } from "react";
import {
  PaymentElement,
  useCheckoutElements,
} from "@stripe/react-stripe-js/checkout";
import { LockIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface PaymentStepProps {
  clientSecret: string;
  isPending: boolean;
  orderId: string;
}

export function PaymentStep({
  isPending,
  orderId,
}: PaymentStepProps) {
  const checkoutResult = useCheckoutElements();
  const [isConfirming, setIsConfirming] = useState(false);

  async function handleConfirmPayment(): Promise<void> {
    if (checkoutResult.type !== "success" || isConfirming) return;

    setIsConfirming(true);

    try {
      const result = await checkoutResult.checkout.confirm({
        redirect: "if_required",
      });

      if (result.type === "error") {
        toast.error(result.error.message ?? "Payment could not be confirmed.");
        setIsConfirming(false);
        return;
      }

      window.dispatchEvent(
        new CustomEvent("wardrobe-cart:updated", {
          detail: {
            id: null,
            items: [],
            itemCount: 0,
            subtotalCents: 0,
          },
        })
      );
      window.location.assign(`/checkout/success?orderId=${orderId}`);
    } catch {
      toast.error("Payment could not be confirmed.");
      setIsConfirming(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl border border-border bg-card p-4">
        <PaymentElement />
      </div>
      <Button
        type="button"
        className="cursor-pointer"
        disabled={checkoutResult.type !== "success" || isPending || isConfirming}
        onClick={handleConfirmPayment}
      >
        {isConfirming ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <LockIcon data-icon="inline-start" />
        )}
        {isConfirming ? "Confirming..." : "Confirm Payment"}
      </Button>
    </div>
  );
}
