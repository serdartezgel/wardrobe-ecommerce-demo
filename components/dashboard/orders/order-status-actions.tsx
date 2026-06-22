"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import {
  BanIcon,
  CheckIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  TruckIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  approveReturn,
  forceCancelOrder,
  rejectReturn,
  updateOrderStatus,
} from "@/lib/db/actions/order.action";
import type { OrderStatusValue } from "@/lib/utils/order-status";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

interface OrderStatusActionsProps {
  orderId: string;
  status: OrderStatusValue;
  role: "admin" | "staff";
}

type StatusAction = {
  label: string;
  status: OrderStatusValue;
  icon: typeof CheckIcon;
};

const nextStatusActions: Partial<Record<OrderStatusValue, StatusAction>> = {
  PENDING: {
    label: "Confirm Order",
    status: "CONFIRMED",
    icon: CheckIcon,
  },
  CONFIRMED: {
    label: "Start Processing",
    status: "PROCESSING",
    icon: PackageCheckIcon,
  },
  PROCESSING: {
    label: "Mark Shipped",
    status: "SHIPPED",
    icon: TruckIcon,
  },
  SHIPPED: {
    label: "Mark Delivered",
    status: "DELIVERED",
    icon: PackageCheckIcon,
  },
};

const cancellableStatuses: OrderStatusValue[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "RETURN_REQUESTED",
];

export function OrderStatusActions({
  orderId,
  status,
  role,
}: OrderStatusActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const nextAction = nextStatusActions[status];
  const canForceCancel = role === "admin" && cancellableStatuses.includes(status);
  const canResolveReturn = status === "RETURN_REQUESTED";
  const hasActions = Boolean(nextAction) || canForceCancel || canResolveReturn;

  function runAction(actionCall: () => Promise<ActionResponse>, message: string) {
    startTransition(async () => {
      const result = await actionCall();

      if (result.success) {
        toast.success(message);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Actions</CardTitle>
        <CardDescription>
          Move the order through valid operational states.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        {nextAction && (
          <Button
            type="button"
            className="cursor-pointer"
            disabled={isPending}
            onClick={() =>
              runAction(
                () => updateOrderStatus({ id: orderId, status: nextAction.status }),
                "Order status updated."
              )
            }
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <nextAction.icon data-icon="inline-start" />
            )}
            {nextAction.label}
          </Button>
        )}
        {canResolveReturn && (
          <>
            <Button
              type="button"
              className="cursor-pointer"
              disabled={isPending}
              onClick={() =>
                runAction(
                  () => approveReturn({ id: orderId }),
                  "Return approved."
                )
              }
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <RotateCcwIcon data-icon="inline-start" />
              )}
              Approve Return
            </Button>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              disabled={isPending}
              onClick={() =>
                runAction(() => rejectReturn({ id: orderId }), "Return rejected.")
              }
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <XIcon data-icon="inline-start" />
              )}
              Reject Return
            </Button>
          </>
        )}
        {canForceCancel && (
          <Button
            type="button"
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending}
            onClick={() =>
              runAction(() => forceCancelOrder({ id: orderId }), "Order cancelled.")
            }
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <BanIcon data-icon="inline-start" />
            )}
            Force Cancel
          </Button>
        )}
        {!hasActions && (
          <p className="text-sm text-muted-foreground">
            No status actions are available for this order.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
