import "dotenv/config";

function parseOrigins(raw?: string): string[] {
  const defaults = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
  ];
  if (!raw || !raw.trim()) return defaults;
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((o) => o.trim().replace(/\/$/, ""))
        .filter(Boolean)
    )
  );
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 5000),
  DATABASE_URL: process.env.DATABASE_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  CORS_ORIGINS: parseOrigins(process.env.CORS_ORIGINS || process.env.FRONTEND_URL),
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN?.trim() || undefined,
  COOKIE_SAME_SITE: (process.env.COOKIE_SAME_SITE as "lax" | "none" | "strict") ||
    (process.env.NODE_ENV === "production" ? "none" : "lax"),
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME?.trim() || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY?.trim() || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET?.trim() || "",
  CLOUDINARY_FOLDER: process.env.CLOUDINARY_FOLDER?.trim() || "sm-properties",
  PUBLIC_API_URL: (process.env.PUBLIC_API_URL || "").trim().replace(/\/$/, ""),
};

export const isProduction = env.NODE_ENV === "production";

export const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
);

export function validateRequiredEnv() {
  const missing: string[] = [];
  if (!env.DATABASE_URL) missing.push("DATABASE_URL");
  if (!env.JWT_SECRET) missing.push("JWT_SECRET");
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction || env.COOKIE_SAME_SITE === "none",
    sameSite: env.COOKIE_SAME_SITE,
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  } as const;
}
