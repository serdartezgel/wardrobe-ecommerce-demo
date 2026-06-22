import { prisma } from "@/lib/db";

export type StaffRole = "admin" | "staff";

export type StaffRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: StaffRole;
  isSuspended: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  hasPassword: boolean;
};

export type ManagementKpis = {
  totalStaff: number;
  activeStaff: number;
  deactivatedStaff: number;
  admins: number;
};

const staffRoles: StaffRole[] = ["admin", "staff"];

export async function getStaffUsers(): Promise<StaffRow[]> {
  const users = await prisma.user.findMany({
    where: { role: { in: staffRoles } },
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      isSuspended: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
      accounts: {
        where: { providerId: "credential" },
        select: { password: true },
        take: 1,
      },
    },
  });

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role === "admin" ? "admin" : "staff",
    isSuspended: user.isSuspended,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    hasPassword: Boolean(user.accounts[0]?.password),
  }));
}

export async function getManagementKpis(): Promise<ManagementKpis> {
  const [totalStaff, deactivatedStaff, admins] = await Promise.all([
    prisma.user.count({ where: { role: { in: staffRoles } } }),
    prisma.user.count({
      where: { role: { in: staffRoles }, isSuspended: true },
    }),
    prisma.user.count({
      where: { role: "admin", isSuspended: false },
    }),
  ]);

  return {
    totalStaff,
    activeStaff: totalStaff - deactivatedStaff,
    deactivatedStaff,
    admins,
  };
}
