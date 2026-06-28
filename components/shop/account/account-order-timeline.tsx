import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format";
import type { OrderStatusValue } from "@/lib/utils/order-status";

interface AccountOrderTimelineProps {
  status: OrderStatusValue;
  createdAt: Date;
  updatedAt: Date;
}

type TimelineStep = {
  status: OrderStatusValue;
  label: string;
};

const fulfillmentSteps: TimelineStep[] = [
  { status: "PENDING", label: "Pending" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "PROCESSING", label: "Processing" },
  { status: "SHIPPED", label: "Shipped" },
  { status: "DELIVERED", label: "Delivered" },
];

const terminalLabels: Partial<Record<OrderStatusValue, string>> = {
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURN_APPROVED: "Return approved",
  RETURN_REJECTED: "Return rejected",
  REFUNDED: "Refunded",
};

function getActiveIndex(status: OrderStatusValue): number {
  const index = fulfillmentSteps.findIndex((step) => step.status === status);
  return index >= 0 ? index : fulfillmentSteps.length - 1;
}

export function AccountOrderTimeline({
  status,
  createdAt,
  updatedAt,
}: AccountOrderTimelineProps) {
  const activeIndex = getActiveIndex(status);
  const terminalLabel = terminalLabels[status];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-5">
        {fulfillmentSteps.map((step, index) => {
          const isComplete = index <= activeIndex;
          const isCurrent = step.status === status;

          return (
            <div
              key={step.status}
              className="flex flex-col gap-2 border-l border-border pl-3"
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  isComplete ? "bg-primary" : "bg-muted-foreground/30"
                )}
              />
              <span className="text-sm font-medium">{step.label}</span>
              <span className="text-xs text-muted-foreground">
                {index === 0
                  ? formatDate(createdAt)
                  : isCurrent
                    ? formatDate(updatedAt)
                    : isComplete
                      ? "Completed"
                      : "Pending"}
              </span>
            </div>
          );
        })}
      </div>
      {terminalLabel && (
        <p className="text-sm text-muted-foreground">
          Current exception state: {terminalLabel}. Timestamp shown from the
          latest order update because detailed status history is not stored yet.
        </p>
      )}
    </div>
  );
}
