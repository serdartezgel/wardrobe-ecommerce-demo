"use client";

import { useTransition } from "react";
import { Undo2Icon } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { requestReturn } from "@/lib/db/actions/account.action";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface RequestReturnButtonProps {
  orderId: string;
}

export function RequestReturnButton({ orderId }: RequestReturnButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleRequestReturn(): void {
    startTransition(async () => {
      const result = await requestReturn({ id: orderId });

      if (result.success) {
        toast.success("Return requested.");
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Button
      type="button"
      className="cursor-pointer"
      disabled={isPending}
      onClick={handleRequestReturn}
    >
      {isPending ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <Undo2Icon data-icon="inline-start" />
      )}
      Request Return
    </Button>
  );
}
