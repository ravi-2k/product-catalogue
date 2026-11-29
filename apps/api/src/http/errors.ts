import type { ApiErrorBody, ErrorCode, FieldErrors } from "@catalogue/shared";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { UpstreamUnavailableError } from "../catalogue/product-source";
import { EmailDeliveryError } from "../email/email-sender";
import type { Logger } from "../logger";

const statusByCode: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  UPSTREAM_UNAVAILABLE: 502,
  EMAIL_DELIVERY_FAILED: 502,
  INTERNAL_ERROR: 500,
};

/** An error that is safe to show to API clients. Anything else is treated as an internal error. */
export class AppError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
    this.status = statusByCode[code];
  }
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  const path = req.originalUrl.split("?")[0];
  next(new AppError("NOT_FOUND", `Route ${req.method} ${path} not found`));
};

/** The single place that turns errors into HTTP responses, so every error has the same shape. */
export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (err, req, res, _next) => {
    const appError = toAppError(err);
    if (appError.status >= 500) {
      logger.error("Request failed", { method: req.method, path: req.path, code: appError.code, err: describe(err) });
    }
    const body: ApiErrorBody = {
      error: {
        code: appError.code,
        message: appError.message,
        ...(appError.details ? { details: appError.details } : {}),
      },
    };
    res.status(appError.status).json(body);
  };
}

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof UpstreamUnavailableError) {
    return new AppError("UPSTREAM_UNAVAILABLE", "Product information is temporarily unavailable. Please try again shortly.");
  }
  if (err instanceof EmailDeliveryError) {
    return new AppError("EMAIL_DELIVERY_FAILED", "We couldn't send your enquiry just now. Please try again in a moment.");
  }
  // Errors raised by Express's own middleware (e.g. body-parser) carry a 4xx status and a `type`.
  if (isHttpError(err) && err.status >= 400 && err.status < 500) {
    if (err.status === 413) return new AppError("VALIDATION_ERROR", "Request body is too large");
    return new AppError("VALIDATION_ERROR", "Request body could not be parsed");
  }
  // Never leak internal messages or stack traces to clients.
  return new AppError("INTERNAL_ERROR", "Something went wrong. Please try again later.");
}

function isHttpError(err: unknown): err is { status: number; type?: string } {
  return typeof err === "object" && err !== null && typeof (err as { status?: unknown }).status === "number";
}

function describe(err: unknown) {
  return err instanceof Error ? { name: err.name, message: err.message, stack: err.stack } : err;
}
