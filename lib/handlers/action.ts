"use server";

import { ZodError, ZodType, z } from "zod";
import type { Session } from "@/lib/auth/auth";
import { getSession } from "@/lib/auth/auth";
import { UnauthorizedError, ValidationError } from "@/lib/config/http-errors";
import { prisma } from "@/lib/db";

type ActionOptions<T> = {
  params?: T;
  schema?: ZodType<T>;
  authorize?: boolean;
};

type ActionContext<T> = {
  params: T | undefined;
  session: Session | null;
  prisma: typeof prisma;
};

const toFieldErrors = (error: ZodError): Record<string, string[]> => {
  const flattened = z.flattenError(error);
  const entries = Object.entries(flattened.fieldErrors).filter(
    (entry): entry is [string, string[]] => Array.isArray(entry[1])
  );
  return Object.fromEntries(entries);
};

async function action<T>({
  params,
  schema,
  authorize = false,
}: ActionOptions<T>): Promise<ActionContext<T> | UnauthorizedError> {
  let validatedParams = params;

  if (schema && params) {
    try {
      validatedParams = schema.parse(params);
    } catch (error) {
      if (error instanceof ZodError) {
        throw new ValidationError(toFieldErrors(error));
      }
      throw new Error("Schema validation failed.");
    }
  }

  let session: Session | null = null;
  if (authorize) {
    session = await getSession();
    if (!session) {
      return new UnauthorizedError();
    }
  }

  return { params: validatedParams, session, prisma };
}

export default action;
