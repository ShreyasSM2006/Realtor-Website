import { Router } from "express";
import { prisma } from "../config/database.js";
import { publicSubmissionLimiter } from "../middleware/rateLimit.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import {
  inquiryCreateSchema,
  ownerSubmissionCreateSchema,
  siteVisitCreateSchema,
} from "../validators/schemas.js";

const router = Router();

// Helper to resolve property link safely by UUID, referenceId, or slug
async function resolvePublishedProperty(
  propertyId?: string | null,
  propertyRef?: string | null
) {
  if (propertyId) {
    const byIdOrSlug = await prisma.property.findFirst({
      where: {
        status: "PUBLISHED",
        OR: [{ id: propertyId }, { referenceId: propertyId }, { slug: propertyId }],
      },
      select: { id: true, title: true, referenceId: true },
    });
    if (byIdOrSlug) return byIdOrSlug;
  }
  if (propertyRef) {
    const byRef = await prisma.property.findFirst({
      where: { status: "PUBLISHED", referenceId: propertyRef },
      select: { id: true, title: true, referenceId: true },
    });
    if (byRef) return byRef;
  }
  return null;
}

// POST /api/inquiries — Public contact / property enquiry
router.post(
  "/inquiries",
  publicSubmissionLimiter,
  asyncHandler(async (req, res) => {
    const data = inquiryCreateSchema.parse(req.body);

    // Honeypot anti-spam check
    if (data.website && data.website.trim().length > 0) {
      res.status(201).json({
        success: true,
        message: "Thank you. Your enquiry has been received.",
      });
      return;
    }

    const linkedProperty = await resolvePublishedProperty(
      data.propertyId,
      data.propertyReference
    );

    const inquiry = await prisma.inquiry.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        topic: data.topic || (linkedProperty ? "Property enquiry" : "General enquiry"),
        source: data.source || "WEBSITE",
        message: data.message ?? null,
        propertyId: linkedProperty?.id ?? null,
        status: "NEW",
      },
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Thank you. Your enquiry has been submitted successfully.",
      data: inquiry,
    });
  })
);

// POST /api/site-visits — Public site visit request
router.post(
  "/site-visits",
  publicSubmissionLimiter,
  asyncHandler(async (req, res) => {
    const data = siteVisitCreateSchema.parse(req.body);

    if (data.website && data.website.trim().length > 0) {
      res.status(201).json({
        success: true,
        message: "Thank you. Your visit request has been received.",
      });
      return;
    }

    const visitDateObj = new Date(`${data.visitDate}T00:00:00.000Z`);
    if (Number.isNaN(visitDateObj.getTime())) {
      throw new AppError(400, "Please provide a valid visit date.");
    }

    const linkedProperty = await resolvePublishedProperty(
      data.propertyId,
      data.propertyReference
    );

    // Duplicate guard: same phone + property + date in active status
    const duplicate = await prisma.siteVisit.findFirst({
      where: {
        phone: data.phone,
        visitDate: visitDateObj,
        propertyId: linkedProperty?.id ?? null,
        status: { in: ["REQUESTED", "SCHEDULED"] },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new AppError(
        409,
        "A site visit request for this property and date already exists for your phone number."
      );
    }

    const visit = await prisma.siteVisit.create({
      data: {
        customerName: data.customerName,
        email: data.email,
        phone: data.phone,
        propertyId: linkedProperty?.id ?? null,
        propertyTitle: linkedProperty?.title || data.propertyTitle || "General property visit",
        propertyReference: linkedProperty?.referenceId || data.propertyReference || null,
        visitDate: visitDateObj,
        visitTime: data.visitTime ?? null,
        message: data.message ?? null,
        status: "REQUESTED",
      },
      select: {
        id: true,
        status: true,
        visitDate: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message:
        "Site visit request received. Our team will contact you to confirm availability.",
      data: visit,
    });
  })
);

// POST /api/owner-submissions — Public List Your Property wizard
router.post(
  "/owner-submissions",
  publicSubmissionLimiter,
  asyncHandler(async (req, res) => {
    const data = ownerSubmissionCreateSchema.parse(req.body);

    if (data.website && data.website.trim().length > 0) {
      res.status(201).json({
        success: true,
        message: "Thank you. Your property submission has been received.",
      });
      return;
    }

    // Soft duplicate check within last 24h for exact same phone + location + type
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentDup = await prisma.ownerSubmission.findFirst({
      where: {
        phone: data.phone,
        location: { equals: data.location, mode: "insensitive" },
        propertyType: data.propertyType,
        createdAt: { gte: since },
      },
      select: { id: true },
    });
    if (recentDup) {
      throw new AppError(
        409,
        "A similar property submission was already received recently. We will review and contact you shortly."
      );
    }

    const submission = await prisma.ownerSubmission.create({
      data: {
        ownerName: data.ownerName,
        email: data.email,
        phone: data.phone,
        propertyType: data.propertyType,
        propertyTitle: data.propertyTitle ?? null,
        location: data.location,
        category: data.category,
        listingPurpose: data.listingPurpose,
        furnishing: data.furnishing ?? null,
        bedrooms: data.bedrooms ?? null,
        area: data.area ?? null,
        expectedPrice: data.expectedPrice ?? null,
        ownershipStatus: data.ownershipStatus ?? null,
        timeline: data.timeline ?? null,
        details: data.details ?? null,
        status: "PENDING",
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message:
        "Your property details have been submitted for review. No listing is published automatically.",
      data: submission,
    });
  })
);

export default router;
