import { Badge } from "@/components/ui/badge";
import type { CustomerDetailAddress } from "@/lib/db/queries/customer.queries";

interface CustomerAddressListProps {
  addresses: CustomerDetailAddress[];
}

export function CustomerAddressList({ addresses }: CustomerAddressListProps) {
  if (addresses.length === 0) {
    return (
      <p className="rounded-3xl border border-border bg-card p-6 text-sm text-muted-foreground">
        No saved addresses.
      </p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {addresses.map((address) => (
        <article
          key={address.id}
          className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-lg font-semibold">
              {address.label ?? "Saved Address"}
            </h3>
            {address.isDefault && <Badge variant="outline">Default</Badge>}
          </div>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <span>{address.line1}</span>
            {address.line2 && <span>{address.line2}</span>}
            <span>
              {[address.city, address.state, address.postalCode]
                .filter(Boolean)
                .join(", ")}
            </span>
            <span>{address.country}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
