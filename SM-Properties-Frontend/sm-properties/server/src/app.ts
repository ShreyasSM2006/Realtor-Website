import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env, isProduction } from "./config/env.js";
import { prisma } from "./config/database.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { verifyOrigin } from "./middleware/csrf.middleware.js";
import { errorHandler } from "./utils/errors.js";
import { getStorageMode, LOCAL_UPLOAD_DIR } from "./services/storage.service.js";
import authRoutes from "./routes/auth.routes.js";
import publicPropertiesRoutes from "./routes/properties.routes.js";
import publicSubmissionsRoutes from "./routes/submissions.routes.js";
import adminPropertiesRoutes from "./routes/admin.properties.routes.js";
import adminManageRoutes from "./routes/admin.manage.routes.js";

const app = express();

// Trust reverse proxy headers in production (Render/Railway/Fly/Nginx) for secure cookies & rate limiting
if (isProduction) {
  app.set("trust proxy", 1);
}

// Security headers (crossOriginResourcePolicy allows images served from /uploads to render on frontend origin)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// Dynamic CORS allow-list from env.CORS_ORIGINS
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const clean = origin.replace(/\/$/, "");
      if (env.CORS_ORIGINS.includes(clean)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: Origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// Lightweight safe request logger (no secrets, no request bodies)
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    if (req.path === "/api/health") return;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`
    );
  });
  next();
});

// Serve local uploaded property images safely when running in LOCAL storage mode
app.use(
  "/uploads",
  express.static(LOCAL_UPLOAD_DIR, {
    maxAge: "7d",
    immutable: false,
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

// Global rate limit & CSRF origin guard on API routes
app.use("/api", apiLimiter);
app.use("/api", verifyOrigin);

app.get("/", (_req, res) => {
  res.json({
    message: "SM Properties API is running",
    storageMode: getStorageMode(),
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
    storageMode: getStorageMode(),
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      message: "Neon database connection successful",
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(503).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api", publicPropertiesRoutes);
app.use("/api", publicSubmissionsRoutes);
app.use("/api/admin", adminPropertiesRoutes);
app.use("/api/admin", adminManageRoutes);

// 404 for unknown API paths
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// Centralized error handler
app.use(errorHandler);

export default app;
