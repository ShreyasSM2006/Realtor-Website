import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Origin verification guard for cookie-authenticated state-changing requests.
 * Rejects cross-site browser requests whose Origin header is not in CORS_ORIGINS.
 * Requests without an Origin header (e.g., server-to-server, curl tests) are allowed.
 */
export function verifyOrigin(req: Request, res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }

  const normalized = origin.replace(/\/$/, "");
  if (env.CORS_ORIGINS.includes(normalized)) {
    next();
    return;
  }

  res.status(403).json({
    success: false,
    message: "Cross-origin state-changing request rejected.",
  });
}
