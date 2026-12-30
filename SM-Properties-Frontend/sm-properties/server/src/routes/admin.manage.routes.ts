import { Router } from "express";
import { prisma } from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import {
  decimalToNumber,
  generateReferenceId,
  propertyInclude,
  serializeProperty,
  slugify,
} from "../utils/format.js";
import { getStorageMode } from "../services/storage.service.js";
import {
  inquiryUpdateSchema,
  ownerSubmissionUpdateSchema,
  settingsUpdateSchema,
  siteVisitCreateSchema,
  siteVisitStatusEnum,
  siteVisitUpdateSchema,
} from "../validators/schemas.js";

const router = Router();
router.use(requireAdmin);

// ======================================================
// DASHBOARD OVERVIEW (Real DB aggregations)
// ======================================================

router.get(
  "/dashboard",
  asyncHandler(async (_req, res) => {
    const [
      totalProperties,
      publishedProperties,
      draftProperties,
      archivedProperties,
      featuredProperties,
      totalInquiries,
      newInquiries,
      totalSubmissions,
      pendingSubmissions,
      totalVisits,
      pendingVisits,
      recentInquiries,
      recentVisits,
      recentSubmissions,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: "PUBLISHED" } }),
      prisma.property.count({ where: { status: "DRAFT" } }),
      prisma.property.count({ where: { status: "ARCHIVED" } }),
      prisma.property.count({ where: { isFeatured: true } }),
      prisma.inquiry.count(),
      prisma.inquiry.count({ where: { status: "NEW" } }),
      prisma.ownerSubmission.count(),
      prisma.ownerSubmission.count({ where: { status: "PENDING" } }),
      prisma.siteVisit.count(),
      prisma.siteVisit.count({
        where: { status: { in: ["REQUESTED", "SCHEDULED"] } },
      }),
      prisma.inquiry.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { property: { select: { title: true, referenceId: true } } },
      }),
      prisma.siteVisit.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { property: { select: { title: true, referenceId: true } } },
      }),
      prisma.ownerSubmission.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const recentActivity = [
      ...recentInquiries.map((i) => ({
        id: `inquiry-${i.id}`,
        name: i.name,
        type: "Property Enquiry",
        property: i.property?.title || i.topic || "General Enquiry",
        status: i.status,
        createdAt: i.createdAt.toISOString(),
        href: "/admin/enquiries",
      })),
      ...recentVisits.map((v) => ({
        id: `visit-${v.id}`,
        name: v.customerName,
        type: "Site Visit Request",
        property: v.property?.title || v.propertyTitle || "Property Visit",
        status: v.status,
        createdAt: v.createdAt.toISOString(),
        href: "/admin/site-visits",
      })),
      ...recentSubmissions.map((s) => ({
        id: `submission-${s.id}`,
        name: s.ownerName,
        type: "Owner Submission",
        property: s.propertyTitle || s.propertyType.replace(/_/g, " "),
        status: s.status,
        createdAt: s.createdAt.toISOString(),
        href: "/admin/owner-submissions",
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 8);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalProperties,
          publishedProperties,
          draftProperties,
          archivedProperties,
          featuredProperties,
          totalInquiries,
          newInquiries,
          totalSubmissions,
          pendingSubmissions,
          totalVisits,
          pendingVisits,
        },
        storageMode: getStorageMode(),
        recentActivity,
      },
    });
  })
);

// ======================================================
// INQUIRIES MANAGEMENT
// ======================================================

function serializeInquiry(i: Prisma.InquiryGetPayload<{
  include: { property: { select: { id: true; title: true; referenceId: true } } };
}>) {
  return {
    id: i.id,
    name: i.name,
    email: i.email || "",
    phone: i.phone,
    topic: i.topic || "",
    source: i.source,
    message: i.message || "",
    internalNotes: i.internalNotes || "",
    status: i.status,
    propertyId: i.propertyId,
    propertyTitle: i.property?.title || i.topic || "General Enquiry",
    propertyReference: i.property?.referenceId || "—",
    createdAt: i.createdAt.toISOString(),
    updatedAt: i.updatedAt.toISOString(),
  };
}

router.get(
  "/inquiries",
  asyncHandler(async (req, res) => {
    const q = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status.toUpperCase() : "";

    const where: Prisma.InquiryWhereInput = {};
    if (status === "NEW" || status === "CONTACTED" || status === "CLOSED") {
      where.status = status;
    }
    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { message: { contains: q, mode: "insensitive" } },
        { property: { title: { contains: q, mode: "insensitive" } } },
        { property: { referenceId: { contains: q, mode: "insensitive" } } },
      ];
    }

    const rows = await prisma.inquiry.findMany({
      where,
      include: {
        property: { select: { id: true, title: true, referenceId: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      data: rows.map(serializeInquiry),
    });
  })
);

router.get(
  "/inquiries/:id",
  asyncHandler(async (req, res) => {
    const row = await prisma.inquiry.findUnique({
      where: { id: String(req.params.id) },
      include: {
        property: { select: { id: true, title: true, referenceId: true } },
      },
    });
    if (!row) throw new AppError(404, "Inquiry not found.");
    res.status(200).json({ success: true, data: serializeInquiry(row) });
  })
);

router.patch(
  "/inquiries/:id",
  asyncHandler(async (req, res) => {
    const data = inquiryUpdateSchema.parse(req.body);
    const updated = await prisma.inquiry.update({
      where: { id: String(req.params.id) },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.internalNotes !== undefined
          ? { internalNotes: data.internalNotes }
          : {}),
      },
      include: {
        property: { select: { id: true, title: true, referenceId: true } },
      },
    });

    res.status(200).json({
      success: true,
      message: "Inquiry updated.",
      data: serializeInquiry(updated),
    });
  })
);

router.delete(
  "/inquiries/:id",
  asyncHandler(async (req, res) => {
    await prisma.inquiry.delete({ where: { id: String(req.params.id) } });
    res.status(200).json({ success: true, message: "Inquiry deleted." });
  })
);

// ======================================================
// SITE VISITS MANAGEMENT
// ======================================================

function serializeVisit(v: Prisma.SiteVisitGetPayload<{
  include: { property: { select: { id: true; title: true; referenceId: true } } };
}>) {
  return {
    id: v.id,
    customerName: v.customerName,
    email: v.email || "",
    phone: v.phone,
    propertyId: v.propertyId || "",
    propertyTitle: v.property?.title || v.propertyTitle || "General Property Visit",
    propertyReference: v.property?.referenceId || v.propertyReference || "—",
    visitDate: v.visitDate.toISOString().slice(0, 10),
    visitTime: v.visitTime || "",
    message: v.message || "",
    notes: v.notes || "",
    status: v.status,
    createdAt: v.createdAt.toISOString(),
    updatedAt: v.updatedAt.toISOString(),
  };
}

router.get(
  "/site-visits",
  asyncHandler(async (req, res) => {
    const q = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status.toUpperCase() : "";

    const where: Prisma.SiteVisitWhereInput = {};
    if (
      status === "REQUESTED" ||
      status === "SCHEDULED" ||
      status === "COMPLETED" ||
      status === "CANCELLED"
    ) {
      where.status = status;
    }
    if (q) {
      where.OR = [
        { customerName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { propertyTitle: { contains: q, mode: "insensitive" } },
        { propertyReference: { contains: q, mode: "insensitive" } },
      ];
    }

    const rows = await prisma.siteVisit.findMany({
      where,
      include: {
        property: { select: { id: true, title: true, referenceId: true } },
      },
      orderBy: [{ visitDate: "asc" }, { createdAt: "desc" }],
    });

    res.status(200).json({ success: true, data: rows.map(serializeVisit) });
  })
);

router.post(
  "/site-visits",
  asyncHandler(async (req, res) => {
    const data = siteVisitCreateSchema.parse(req.body);
    const visitDateObj = new Date(`${data.visitDate}T00:00:00.000Z`);

    let linkedPropertyId: string | null = null;
    if (data.propertyId || data.propertyReference) {
      const found = await prisma.property.findFirst({
        where: {
          OR: [
            ...(data.propertyId ? [{ id: data.propertyId }] : []),
            ...(data.propertyReference
              ? [{ referenceId: data.propertyReference }]
              : []),
          ],
        },
        select: { id: true },
      });
      linkedPropertyId = found?.id ?? null;
    }

    const created = await prisma.siteVisit.create({
      data: {
        customerName: data.customerName,
        email: data.email,
        phone: data.phone,
        propertyId: linkedPropertyId,
        propertyTitle: data.propertyTitle || "Property visit",
        propertyReference: data.propertyReference || null,
        visitDate: visitDateObj,
        visitTime: data.visitTime || null,
        message: data.message || null,
        notes: data.notes || null,
        status: data.status || "SCHEDULED",
      },
      include: {
        property: { select: { id: true, title: true, referenceId: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: "Site visit created.",
      data: serializeVisit(created),
    });
  })
);

router.put(
  "/site-visits/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const data = siteVisitUpdateSchema.parse(req.body);

    const updated = await prisma.siteVisit.update({
      where: { id },
      data: {
        ...(data.customerName !== undefined ? { customerName: data.customerName } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.propertyTitle !== undefined ? { propertyTitle: data.propertyTitle } : {}),
        ...(data.propertyReference !== undefined
          ? { propertyReference: data.propertyReference }
          : {}),
        ...(data.visitDate
          ? { visitDate: new Date(`${data.visitDate}T00:00:00.000Z`) }
          : {}),
        ...(data.visitTime !== undefined ? { visitTime: data.visitTime } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.message !== undefined ? { message: data.message } : {}),
        ...(data.status ? { status: data.status } : {}),
      },
      include: {
        property: { select: { id: true, title: true, referenceId: true } },
      },
    });

    res.status(200).json({
      success: true,
      message: "Site visit updated.",
      data: serializeVisit(updated),
    });
  })
);

router.patch(
  "/site-visits/:id/status",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const status = siteVisitStatusEnum.parse(req.body?.status);
    const updated = await prisma.siteVisit.update({
      where: { id },
      data: { status },
      include: {
        property: { select: { id: true, title: true, referenceId: true } },
      },
    });
    res.status(200).json({
      success: true,
      message: `Site visit marked as ${status}.`,
      data: serializeVisit(updated),
    });
  })
);

router.delete(
  "/site-visits/:id",
  asyncHandler(async (req, res) => {
    await prisma.siteVisit.delete({ where: { id: String(req.params.id) } });
    res.status(200).json({ success: true, message: "Site visit deleted." });
  })
);

// ======================================================
// OWNER SUBMISSIONS MANAGEMENT + CONVERT TO DRAFT
// ======================================================

function serializeSubmission(
  s: Prisma.OwnerSubmissionGetPayload<Record<string, never>>
) {
  return {
    id: s.id,
    ownerName: s.ownerName,
    email: s.email || "",
    phone: s.phone,
    propertyType: s.propertyType,
    propertyTitle: s.propertyTitle || "",
    location: s.location,
    category: s.category,
    listingPurpose: s.listingPurpose,
    furnishing: s.furnishing || "",
    bedrooms: s.bedrooms,
    area: decimalToNumber(s.area),
    expectedPrice: decimalToNumber(s.expectedPrice),
    ownershipStatus: s.ownershipStatus || "",
    timeline: s.timeline || "",
    details: s.details || "",
    internalNotes: s.internalNotes || "",
    convertedPropertyId: s.convertedPropertyId || null,
    status: s.status,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

router.get(
  "/owner-submissions",
  asyncHandler(async (req, res) => {
    const q = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status.toUpperCase() : "";

    const where: Prisma.OwnerSubmissionWhereInput = {};
    if (
      status === "PENDING" ||
      status === "REVIEWED" ||
      status === "LISTED" ||
      status === "REJECTED"
    ) {
      where.status = status;
    }
    if (q) {
      where.OR = [
        { ownerName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { propertyTitle: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
      ];
    }

    const rows = await prisma.ownerSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      data: rows.map(serializeSubmission),
    });
  })
);

router.get(
  "/owner-submissions/:id",
  asyncHandler(async (req, res) => {
    const row = await prisma.ownerSubmission.findUnique({
      where: { id: String(req.params.id) },
    });
    if (!row) throw new AppError(404, "Owner submission not found.");
    res.status(200).json({ success: true, data: serializeSubmission(row) });
  })
);

router.patch(
  "/owner-submissions/:id",
  asyncHandler(async (req, res) => {
    const data = ownerSubmissionUpdateSchema.parse(req.body);
    const updated = await prisma.ownerSubmission.update({
      where: { id: String(req.params.id) },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.internalNotes !== undefined
          ? { internalNotes: data.internalNotes }
          : {}),
      },
    });
    res.status(200).json({
      success: true,
      message: "Owner submission updated.",
      data: serializeSubmission(updated),
    });
  })
);

// Convert approved owner submission into a DRAFT Property listing (never auto-publishes!)
router.post(
  "/owner-submissions/:id/convert",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const sub = await prisma.ownerSubmission.findUnique({ where: { id } });
    if (!sub) throw new AppError(404, "Owner submission not found.");
    if (sub.convertedPropertyId) {
      throw new AppError(
        409,
        "This submission has already been converted into a property listing."
      );
    }

    const localityName = sub.location.split(",")[0]?.trim() || sub.location;
    const locSlug = slugify(localityName);

    const result = await prisma.$transaction(async (tx) => {
      let loc = await tx.location.findFirst({
        where: {
          OR: [
            { slug: locSlug },
            { locality: { equals: localityName, mode: "insensitive" } },
          ],
        },
      });
      if (!loc) {
        loc = await tx.location.create({
          data: {
            slug: locSlug || null,
            locality: localityName,
            city: "Thane",
            state: "Maharashtra",
            country: "India",
          },
        });
      }

      const title =
        sub.propertyTitle?.trim() ||
        `${sub.bedrooms ? `${sub.bedrooms} BHK ` : ""}${sub.propertyType.replace(/_/g, " ")} in ${localityName}`;
      const baseSlug = slugify(title) || `owner-listing-${Date.now()}`;
      const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-5)}`;
      const referenceId = generateReferenceId("SM");

      const property = await tx.property.create({
        data: {
          referenceId,
          slug: uniqueSlug,
          title,
          description:
            sub.details?.trim() ||
            `Submitted by owner in ${sub.location}. Review specifications and add verified photos before publishing.`,
          category: sub.category,
          propertyType: sub.propertyType,
          listingPurpose: sub.listingPurpose,
          availability: "READY_TO_MOVE",
          furnishing: sub.furnishing ?? null,
          price: sub.expectedPrice,
          bedrooms: sub.bedrooms,
          area: sub.area,
          address: sub.location,
          status: "DRAFT",
          isFeatured: false,
          locationId: loc.id,
        },
        include: propertyInclude,
      });

      const updatedSub = await tx.ownerSubmission.update({
        where: { id },
        data: {
          status: "LISTED",
          convertedPropertyId: property.id,
        },
      });

      return { property, submission: updatedSub };
    });

    res.status(201).json({
      success: true,
      message:
        "Converted into a DRAFT property listing. Add images and review details before publishing.",
      data: {
        property: serializeProperty(result.property),
        submission: serializeSubmission(result.submission),
      },
    });
  })
);

router.delete(
  "/owner-submissions/:id",
  asyncHandler(async (req, res) => {
    await prisma.ownerSubmission.delete({ where: { id: String(req.params.id) } });
    res.status(200).json({ success: true, message: "Owner submission deleted." });
  })
);

// ======================================================
// SITE SETTINGS (Database-backed singleton)
// ======================================================

router.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    const settings = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });
    res.status(200).json({ success: true, data: settings });
  })
);

router.put(
  "/settings",
  asyncHandler(async (req, res) => {
    const raw = settingsUpdateSchema.parse(req.body);
    const data: Prisma.SiteSettingsUpdateInput = {};
    if (raw.businessName !== undefined) data.businessName = raw.businessName;
    if (raw.representativeName !== undefined) data.representativeName = raw.representativeName;
    if (raw.businessEmail !== undefined) data.businessEmail = raw.businessEmail;
    if (raw.businessPhone !== undefined) data.businessPhone = raw.businessPhone;
    if (raw.whatsappNumber !== undefined) data.whatsappNumber = raw.whatsappNumber;
    if (raw.businessAddress !== undefined) data.businessAddress = raw.businessAddress;
    if (raw.businessHours !== undefined) data.businessHours = raw.businessHours;
    if (raw.notifyEnquiries !== undefined) data.notifyEnquiries = raw.notifyEnquiries;
    if (raw.notifySiteVisits !== undefined) data.notifySiteVisits = raw.notifySiteVisits;
    if (raw.notifyOwnerSubmissions !== undefined) data.notifyOwnerSubmissions = raw.notifyOwnerSubmissions;
    if (raw.showFeaturedProperties !== undefined) data.showFeaturedProperties = raw.showFeaturedProperties;
    if (raw.showTestimonials !== undefined) data.showTestimonials = raw.showTestimonials;
    if (raw.maintenanceMode !== undefined) data.maintenanceMode = raw.maintenanceMode;

    const createData: Prisma.SiteSettingsCreateInput = {
      id: "default",
      ...(raw.businessName !== undefined ? { businessName: raw.businessName } : {}),
      ...(raw.representativeName !== undefined ? { representativeName: raw.representativeName } : {}),
      ...(raw.businessEmail !== undefined ? { businessEmail: raw.businessEmail } : {}),
      ...(raw.businessPhone !== undefined ? { businessPhone: raw.businessPhone } : {}),
      ...(raw.whatsappNumber !== undefined ? { whatsappNumber: raw.whatsappNumber } : {}),
      ...(raw.businessAddress !== undefined ? { businessAddress: raw.businessAddress } : {}),
      ...(raw.businessHours !== undefined ? { businessHours: raw.businessHours } : {}),
      ...(raw.notifyEnquiries !== undefined ? { notifyEnquiries: raw.notifyEnquiries } : {}),
      ...(raw.notifySiteVisits !== undefined ? { notifySiteVisits: raw.notifySiteVisits } : {}),
      ...(raw.notifyOwnerSubmissions !== undefined ? { notifyOwnerSubmissions: raw.notifyOwnerSubmissions } : {}),
      ...(raw.showFeaturedProperties !== undefined ? { showFeaturedProperties: raw.showFeaturedProperties } : {}),
      ...(raw.showTestimonials !== undefined ? { showTestimonials: raw.showTestimonials } : {}),
      ...(raw.maintenanceMode !== undefined ? { maintenanceMode: raw.maintenanceMode } : {}),
    };

    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: data,
      create: createData,
    });
    res.status(200).json({
      success: true,
      message: "Settings saved to database.",
      data: updated,
    });
  })
);

export default router;
