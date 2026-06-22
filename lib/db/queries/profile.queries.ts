import { prisma } from "@/lib/db";

export type DashboardProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "admin" | "staff";
  createdAt: Date;
  updatedAt: Date;
};

export async function getDashboardProfile(
  userId: string
): Promise<DashboardProfile | null> {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: { in: ["admin", "staff"] } },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) return null;

  return {
    ...user,
    role: user.role === "admin" ? "admin" : "staff",
  };
}
