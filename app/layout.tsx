import type { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "sonner";

import { inter, notoSerif } from "@/app/fonts";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";
import { getBaseUrl } from "@/lib/seo/url";
import { cn } from "@/lib/utils/index";

import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getStoreBranding();

  return {
    metadataBase: new URL(getBaseUrl()),
    title: {
      default: branding.name,
      template: `%s | ${branding.name}`,
    },
    description:
      "A multi-brand wardrobe and sportswear store with curated collections, deals, and account tools.",
    applicationName: branding.name,
    openGraph: {
      title: branding.name,
      description:
        "A multi-brand wardrobe and sportswear store with curated collections, deals, and account tools.",
      siteName: branding.name,
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          inter.variable,
          notoSerif.variable,
          "flex min-h-svh flex-col bg-background font-sans text-foreground antialiased"
        )}
      >
        <NextTopLoader color="var(--primary)" showSpinner={false} height={2} />
        <NuqsAdapter>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <TooltipProvider>
              {children}
              <Toaster position="bottom-right" richColors />
            </TooltipProvider>
          </ThemeProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
