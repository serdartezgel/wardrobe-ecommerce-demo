import { OrderStatus, ReviewStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type DashboardNotifications = {
  lowStockVariants: number;
  unconfirmedOrders: number;
  pendingReviews: number;
};

export async function getDashboardNotifications(): Promise<DashboardNotifications> {
  const [lowStockVariants, unconfirmedOrders, pendingReviews] =
    await Promise.all([
      prisma.productVariant.count({
        where: {
          stock: {
            lte: prisma.productVariant.fields.lowStockThreshold,
          },
        },
      }),
      prisma.order.count({
        where: {
          status: OrderStatus.PENDING,
        },
      }),
      prisma.review.count({
        where: {
          status: ReviewStatus.PENDING,
        },
      }),
    ]);

  return {
    lowStockVariants,
    unconfirmedOrders,
    pendingReviews,
  };
}
