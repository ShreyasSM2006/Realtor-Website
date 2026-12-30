import type { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodError } from "zod";
import multer from "multer";
import { Prisma } from "../generated/prisma/client.js";
import { isProduction } from "../config/env.js";

export class AppError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const fieldErrors = err.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    res.status(400).json({
      success: false,
      message: fieldErrors[0]?.message || "Validation failed",
      errors: fieldErrors,
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    const msg =
      err.code === "LIMIT_FILE_SIZE"
        ? "File is too large. Maximum allowed size is 8 MB per image."
        : err.code === "LIMIT_FILE_COUNT"
          ? "Too many files uploaded at once (maximum 10 images)."
          : err.message;
    res.status(400).json({ success: false, message: msg });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({
        success: false,
        message: "A record with this unique value already exists.",
      });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({
        success: false,
        message: "Requested record was not found.",
      });
      return;
    }
    if (err.code === "P2003") {
      res.status(400).json({
        success: false,
        message: "Referenced record does not exist or cannot be removed.",
      });
      return;
    }
  }

  if (err instanceof Error && err.message.startsWith("CORS:")) {
    res.status(403).json({
      success: false,
      message: "Origin is not permitted by CORS policy.",
    });
    return;
  }

  console.error("Unhandled API error:", err);
  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
    ...(!isProduction && err instanceof Error ? { debug: err.message } : {}),
  });
}
