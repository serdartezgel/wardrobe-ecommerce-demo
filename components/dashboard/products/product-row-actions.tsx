"use client";

import { useTransition } from "react";
import {
  EyeIcon,
  EyeOffIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import {
  toggleProductActive,
} from "@/lib/db/actions/product.action";
import type { ProductRow } from "@/lib/db/queries/product.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ProductRowActionsProps {
  product: ProductRow;
  role: "admin" | "staff";
  onDelete: (product: ProductRow) => void;
}

export function ProductRowActions({
  product,
  role,
  onDelete,
}: ProductRowActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggleActive(): void {
    startTransition(async () => {
      const result = await toggleProductActive({
        id: product.id,
        isActive: !product.isActive,
      });

      if (result.success) {
        toast.success(
          product.isActive ? "Product deactivated." : "Product activated."
        );
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for ${product.name}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => router.push(`/dashboard/products/${product.id}`)}
          >
            <PencilIcon data-icon="inline-start" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleToggleActive} disabled={isPending}>
            {product.isActive ? (
              <EyeOffIcon data-icon="inline-start" />
            ) : (
              <EyeIcon data-icon="inline-start" />
            )}
            {product.isActive ? "Deactivate" : "Activate"}
          </DropdownMenuItem>
          {role === "admin" && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(product)}
            >
              <Trash2Icon data-icon="inline-start" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
