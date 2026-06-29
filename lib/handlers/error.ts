import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { RequestError, ValidationError } from "@/lib/config/http-errors";
import logger from "@/lib/config/logger";

export type ResponseType = "api" | "server";

const toFieldErrors = (error: ZodError): Record<string, string[]> => {
  const flattened = z.flattenError(error);
  const entries = Object.entries(flattened.fieldErrors).filter(
    (entry): entry is [string, string[]] => Array.isArray(entry[1])
  );
  return Object.fromEntries(entries);
};

const formatResponse = (
  responseType: ResponseType,
  status: number,
  message: string,
  errors?: Record<string, string[]>
) => {
  const responseContent = {
    success: false,
    error: { message, details: errors },
  };
  return responseType === "api"
    ? NextResponse.json(responseContent, { status })
    : { status, ...responseContent };
};

const handleError = (error: unknown, responseType: ResponseType = "server") => {
  if (error instanceof RequestError) {
    logger.error(
      { err: error },
      `${responseType.toUpperCase()} Error: ${error.message}`
    );
    return formatResponse(
      responseType,
      error.statusCode,
      error.message,
      error.errors
    );
  }

  if (error instanceof ZodError) {
    const validationError = new ValidationError(toFieldErrors(error));
    logger.error(
      { err: error },
      `Validation Error: ${validationError.message}`
    );
    return formatResponse(
      responseType,
      validationError.statusCode,
      validationError.message,
      validationError.errors
    );
  }

  if (error instanceof Error) {
    logger.error(error.message);
    return formatResponse(
      responseType,
      500,
      "Something went wrong. Please try again."
    );
  }

  logger.error({ err: error }, "An unexpected error has occurred.");
  return formatResponse(responseType, 500, "An unexpected error has occurred.");
};

export default handleError;
