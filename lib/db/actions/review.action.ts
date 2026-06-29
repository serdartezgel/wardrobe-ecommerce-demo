"use server";

import { revalidatePath } from "next/cache";

import { ReviewStatus } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import { createAuditLog } from "@/lib/utils/audit";
import {
  reviewIdSchema,
  submitReviewSchema,
  type ReviewIdInput,
  type SubmitReviewInput,
} from "@/lib/validations/review.validation";

const REVIEWS_PATH = "/dashboard/reviews";

async function updateReviewStatus(
  params: ReviewIdInput,
  status: ReviewStatus
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: reviewIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const review = await prisma.review.findUnique({
      where: { id: validated!.id },
      select: { id: true, status: true, isApproved: true },
    });

    if (!review) throw new RequestError(404, "Review not found.");

    const isApproved = status === ReviewStatus.APPROVED;

    if (review.status === status && review.isApproved === isApproved) {
      return { success: true, data: null };
    }

    await prisma.$transaction(async (tx) => {
      await tx.review.update({
        where: { id: review.id },
        data: {
          status,
          isApproved,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: status === ReviewStatus.APPROVED ? "APPROVE_REVIEW" : "REJECT_REVIEW",
        entityType: "Review",
        entityId: review.id,
        before: review,
        after: {
          id: review.id,
          status,
          isApproved,
        },
      });
    });

    revalidatePath(REVIEWS_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function approveReview(
  params: ReviewIdInput
): Promise<ActionResponse> {
  return updateReviewStatus(params, ReviewStatus.APPROVED);
}

export async function rejectReview(
  params: ReviewIdInput
): Promise<ActionResponse> {
  return updateReviewStatus(params, ReviewStatus.REJECTED);
}

export async function deleteReview(
  params: ReviewIdInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: reviewIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const review = await prisma.review.findUnique({
      where: { id: validated!.id },
      select: { id: true, status: true, isApproved: true },
    });

    if (!review) throw new RequestError(404, "Review not found.");

    await prisma.$transaction(async (tx) => {
      await tx.review.delete({
        where: { id: review.id },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "DELETE_REVIEW",
        entityType: "Review",
        entityId: review.id,
        before: review,
      });
    });

    revalidatePath(REVIEWS_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function submitReview(
  params: SubmitReviewInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: submitReviewSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const product = await prisma.product.findFirst({
      where: {
        id: validated!.productId,
        isActive: true,
        isPublished: true,
      },
      select: {
        id: true,
        slug: true,
        category: {
          select: {
            slug: true,
          },
        },
      },
    });

    if (!product) throw new RequestError(404, "Product not found.");

    const existingReview = await prisma.review.findFirst({
      where: {
        productId: product.id,
        userId: session!.user.id,
      },
      select: { id: true },
    });

    if (existingReview) {
      await prisma.review.update({
        where: { id: existingReview.id },
        data: {
          rating: validated!.rating,
          body: validated!.body,
          status: ReviewStatus.PENDING,
          isApproved: false,
        },
      });
    } else {
      await prisma.review.create({
        data: {
          productId: product.id,
          userId: session!.user.id,
          rating: validated!.rating,
          body: validated!.body,
          status: ReviewStatus.PENDING,
          isApproved: false,
        },
      });
    }

    revalidatePath(`/${product.category.slug}/${product.slug}`);
    revalidatePath(REVIEWS_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
