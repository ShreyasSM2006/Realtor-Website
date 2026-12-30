import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../config/database.js";
import { requireAdmin } from "../middleware/auth.middleware.js";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { env, getAuthCookieOptions } from "../config/env.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import {
  adminPasswordUpdateSchema,
  adminProfileUpdateSchema,
} from "../validators/schemas.js";

const router = Router();

router.post(
  "/login",
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      throw new AppError(400, "Email and password are required");
    }

    const admin = await prisma.admin.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    if (!admin) {
      throw new AppError(401, "Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);

    if (!passwordMatches) {
      throw new AppError(401, "Invalid email or password");
    }

    if (!env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign({ adminId: admin.id }, env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("sm_admin_token", token, getAuthCookieOptions());

    res.status(200).json({
      success: true,
      message: "Login successful",
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  })
);

router.get(
  "/me",
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (!req.adminId) {
      throw new AppError(401, "Authentication required");
    }

    const admin = await prisma.admin.findUnique({
      where: { id: req.adminId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!admin) {
      throw new AppError(401, "Admin account not found");
    }

    res.status(200).json({
      success: true,
      admin,
    });
  })
);

router.put(
  "/profile",
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (!req.adminId) throw new AppError(401, "Authentication required");

    const parsed = adminProfileUpdateSchema.parse(req.body);
    const normalizedEmail = parsed.email.toLowerCase();

    const conflict = await prisma.admin.findFirst({
      where: { email: normalizedEmail, id: { not: req.adminId } },
    });
    if (conflict) {
      throw new AppError(409, "Another admin account already uses this email.");
    }

    const admin = await prisma.admin.update({
      where: { id: req.adminId },
      data: { name: parsed.name, email: normalizedEmail },
      select: { id: true, name: true, email: true },
    });

    res.status(200).json({
      success: true,
      message: "Admin profile updated.",
      admin,
    });
  })
);

router.put(
  "/password",
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (!req.adminId) throw new AppError(401, "Authentication required");

    const parsed = adminPasswordUpdateSchema.parse(req.body);
    const admin = await prisma.admin.findUnique({
      where: { id: req.adminId },
    });
    if (!admin) throw new AppError(404, "Admin account not found.");

    const matches = await bcrypt.compare(
      parsed.currentPassword,
      admin.passwordHash
    );
    if (!matches) {
      throw new AppError(400, "Current password is incorrect.");
    }

    const passwordHash = await bcrypt.hash(parsed.newPassword, 12);
    await prisma.admin.update({
      where: { id: req.adminId },
      data: { passwordHash },
    });

    res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  })
);

router.post("/logout", (_req, res) => {
  const { maxAge: _omit, ...clearOpts } = getAuthCookieOptions();
  res.clearCookie("sm_admin_token", clearOpts);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
});

export default router;
