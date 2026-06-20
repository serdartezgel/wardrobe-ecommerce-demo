import Link from "next/link";
import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type AuthCardProps = {
  storeName: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthCard({
  storeName,
  title,
  description,
  children,
}: AuthCardProps) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/30 px-4 py-10">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Link
          href="/"
          className="self-center font-heading text-3xl font-bold uppercase text-primary"
        >
          {storeName}
        </Link>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-semibold">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
      </div>
    </main>
  );
}
