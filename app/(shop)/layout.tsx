import { ShopShell } from "@/components/shop/layout/shop-shell";
import { getSession } from "@/lib/auth/auth";
import { getCart } from "@/lib/db/queries/cart.queries";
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
  const cart =
    session?.user.role === "customer" ? await getCart(session.user.id) : null;

  return (
    <ShopShell
      key={session?.user.id ?? "guest"}
      branding={branding}
      cart={cart}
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
