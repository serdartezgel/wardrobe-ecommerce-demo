import { ReviewStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type ReviewRow = {
  id: string;
  productId: string;
  productName: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  body: string;
  status: ReviewStatus;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type ReviewKpis = {
  totalReviews: number;
  pendingReviews: number;
  approvedReviews: number;
  rejectedReviews: number;
};

export async function getReviews(): Promise<ReviewRow[]> {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      productId: true,
      rating: true,
      body: true,
      status: true,
      isApproved: true,
      createdAt: true,
      updatedAt: true,
      product: {
        select: {
          name: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return reviews.map((review) => ({
    id: review.id,
    productId: review.productId,
    productName: review.product.name,
    customerId: review.user.id,
    customerName: review.user.name,
    customerEmail: review.user.email,
    rating: review.rating,
    body: review.body,
    status: review.status,
    isApproved: review.isApproved,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  }));
}

export async function getReviewKpis(): Promise<ReviewKpis> {
  const [totalReviews, pendingReviews, approvedReviews, rejectedReviews] =
    await Promise.all([
      prisma.review.count(),
      prisma.review.count({ where: { status: ReviewStatus.PENDING } }),
      prisma.review.count({ where: { status: ReviewStatus.APPROVED } }),
      prisma.review.count({ where: { status: ReviewStatus.REJECTED } }),
    ]);

  return {
    totalReviews,
    pendingReviews,
    approvedReviews,
    rejectedReviews,
  };
}
