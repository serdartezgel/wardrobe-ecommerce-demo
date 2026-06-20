import { ShopShell } from "@/components/shop/layout/shop-shell";
import { getSession } from "@/lib/auth/auth";
import { getCategoryTree } from "@/lib/db/queries/category.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export default async function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [categories, session, branding] = await Promise.all([
    getCategoryTree(),
    getSession(),
    getStoreBranding(),
  ]);

  return (
    <ShopShell
      branding={branding}
      categories={categories}
      user={
        session
          ? {
              name: session.user.name,
              email: session.user.email,
              image: session.user.image,
              role: session.user.role,
            }
          : null
      }
    >
      {children}
    </ShopShell>
  );
}
