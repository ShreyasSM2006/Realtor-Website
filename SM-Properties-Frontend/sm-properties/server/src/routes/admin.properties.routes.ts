import crypto from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { prisma } from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import {
  generateReferenceId,
  propertyInclude,
  serializeProperty,
  slugify,
} from "../utils/format.js";
import {
  deleteStoredAsset,
  getStorageMode,
  uploadImageBuffer,
} from "../services/storage.service.js";
import {
  addImageUrlSchema,
  amenitySchema,
  locationSchema,
  propertyFeaturedUpdateSchema,
  propertyInputSchema,
  propertyStatusUpdateSchema,
  reorderImagesSchema,
} from "../validators/schemas.js";

const router = Router();
router.use(requireAdmin);

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(
        new AppError(
          400,
          "Only JPG, PNG, WebP, and AVIF image files are allowed."
        )
      );
      return;
    }
    cb(null, true);
  },
});

async function ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
  const clean = slugify(base) || `property-${Date.now()}`;
  let candidate = clean;
  let counter = 1;
  while (true) {
    const existing = await prisma.property.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!existing) return candidate;
    counter += 1;
    candidate = `${clean}-${counter}`;
  }
}

async function ensureUniqueReferenceId(
  raw?: string,
  excludeId?: string
): Promise<string> {
  if (raw && raw.trim()) {
    const candidate = raw.trim().toUpperCase();
    const conflict = await prisma.property.findFirst({
      where: {
        referenceId: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (conflict) {
      throw new AppError(409, `Reference ID "${candidate}" is already in use.`);
    }
    return candidate;
  }

  let candidate = generateReferenceId();
  while (
    await prisma.property.findUnique({
      where: { referenceId: candidate },
      select: { id: true },
    })
  ) {
    candidate = generateReferenceId();
  }
  return candidate;
}

async function findOrCreateLocation(input: {
  locationId?: string;
  locality: string;
  city: string;
  state: string;
  country: string;
}) {
  if (input.locationId) {
    const found = await prisma.location.findUnique({
      where: { id: input.locationId },
    });
    if (found) return found;
  }

  const locSlug = slugify(input.locality);
  const existing = await prisma.location.findFirst({
    where: {
      OR: [
        { slug: locSlug },
        {
          locality: { equals: input.locality, mode: "insensitive" },
          city: { equals: input.city, mode: "insensitive" },
        },
      ],
    },
  });
  if (existing) return existing;

  return prisma.location.create({
    data: {
      slug: locSlug || null,
      locality: input.locality,
      city: input.city,
      state: input.state,
      country: input.country,
    },
  });
}

async function resolveAmenityIds(names: string[]): Promise<string[]> {
  const uniqueNames = Array.from(
    new Set(names.map((n) => n.trim()).filter(Boolean))
  );
  const ids: string[] = [];
  for (const name of uniqueNames) {
    const found = await prisma.amenity.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
      select: { id: true },
    });
    if (found) {
      ids.push(found.id);
    } else {
      const created = await prisma.amenity.create({ data: { name } });
      ids.push(created.id);
    }
  }
  return ids;
}

// GET /api/admin/properties — List all properties (all statuses)
router.get(
  "/properties",
  asyncHandler(async (req, res) => {
    const q = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status.toUpperCase() : "";
    const purpose = typeof req.query.purpose === "string" ? req.query.purpose.toUpperCase() : "";
    const category = typeof req.query.category === "string" ? req.query.category.toUpperCase() : "";

    const where: Prisma.PropertyWhereInput = {};
    if (status === "DRAFT" || status === "PUBLISHED" || status === "ARCHIVED") {
      where.status = status;
    }
    if (purpose === "SALE" || purpose === "RENT") {
      where.listingPurpose = purpose;
    }
    if (
      category === "RESIDENTIAL" ||
      category === "COMMERCIAL" ||
      category === "LAND" ||
      category === "INDUSTRIAL"
    ) {
      where.category = category;
    }
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { referenceId: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        { location: { locality: { contains: q, mode: "insensitive" } } },
        { location: { city: { contains: q, mode: "insensitive" } } },
      ];
    }

    const rows = await prisma.property.findMany({
      where,
      include: propertyInclude,
      orderBy: { updatedAt: "desc" },
    });

    res.status(200).json({
      success: true,
      storageMode: getStorageMode(),
      data: rows.map(serializeProperty),
    });
  })
);

// GET /api/admin/properties/:id
router.get(
  "/properties/:id",
  asyncHandler(async (req, res) => {
    const row = await prisma.property.findUnique({
      where: { id: String(req.params.id) },
      include: propertyInclude,
    });
    if (!row) throw new AppError(404, "Property not found.");
    res.status(200).json({ success: true, data: serializeProperty(row) });
  })
);

// POST /api/admin/properties
router.post(
  "/properties",
  asyncHandler(async (req, res) => {
    const input = propertyInputSchema.parse(req.body);
    const location = await findOrCreateLocation({
      ...(input.locationId ? { locationId: input.locationId } : {}),
      locality: input.locality,
      city: input.city,
      state: input.state,
      country: input.country,
    });

    const referenceId = await ensureUniqueReferenceId(input.referenceId);
    const slug = await ensureUniqueSlug(input.slug || input.title);
    const amenityIds = await resolveAmenityIds(input.amenities);

    const created = await prisma.property.create({
      data: {
        referenceId,
        slug,
        title: input.title,
        description: input.description,
        highlights: input.highlights,
        category: input.category,
        propertyType: input.propertyType,
        listingPurpose: input.listingPurpose,
        availability: input.availability,
        furnishing: input.furnishing ?? null,
        price: input.price,
        currency: input.currency,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        area: input.area,
        areaUnit: input.areaUnit,
        floorNumber: input.floorNumber,
        totalFloors: input.totalFloors,
        facing: input.facing,
        parkingSpaces: input.parkingSpaces,
        parkingType: input.parkingType,
        address: input.address,
        status: input.status,
        isFeatured: input.isFeatured,
        publishedAt: input.status === "PUBLISHED" ? new Date() : null,
        archivedAt: input.status === "ARCHIVED" ? new Date() : null,
        locationId: location.id,
        amenities: {
          create: amenityIds.map((amenityId) => ({ amenityId })),
        },
        ...(input.imageUrls && input.imageUrls.length > 0
          ? {
              images: {
                create: input.imageUrls.map((url, idx) => ({
                  storageKey: `url:${crypto.randomUUID()}`,
                  imageUrl: url,
                  altText: `${input.title} image ${idx + 1}`,
                  provider: "URL",
                  isPrimary: idx === 0,
                  displayOrder: idx,
                })),
              },
            }
          : {}),
      },
      include: propertyInclude,
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully.",
      data: serializeProperty(created),
    });
  })
);

// PUT /api/admin/properties/:id
router.put(
  "/properties/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.property.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!existing) throw new AppError(404, "Property not found.");

    const input = propertyInputSchema.parse(req.body);
    const location = await findOrCreateLocation({
      ...(input.locationId ? { locationId: input.locationId } : {}),
      locality: input.locality,
      city: input.city,
      state: input.state,
      country: input.country,
    });

    const referenceId = await ensureUniqueReferenceId(input.referenceId, id);
    const slug = await ensureUniqueSlug(input.slug || input.title, id);
    const amenityIds = await resolveAmenityIds(input.amenities);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.propertyAmenity.deleteMany({ where: { propertyId: id } });

      // Optional URL sync only when caller explicitly supplies imageUrls
      if (input.imageUrls) {
        const keepUrls = new Set(input.imageUrls);
        const existingUrlMap = new Map(
          existing.images.map((img) => [img.imageUrl || "", img])
        );

        const toRemove = existing.images.filter(
          (img) => img.provider === "URL" && !keepUrls.has(img.imageUrl || "")
        );
        if (toRemove.length > 0) {
          await tx.propertyImage.deleteMany({
            where: { id: { in: toRemove.map((i) => i.id) } },
          });
        }

        let order = 0;
        for (const url of input.imageUrls) {
          const match = existingUrlMap.get(url);
          if (match) {
            await tx.propertyImage.update({
              where: { id: match.id },
              data: { displayOrder: order, isPrimary: order === 0 },
            });
          } else {
            await tx.propertyImage.create({
              data: {
                propertyId: id,
                storageKey: `url:${crypto.randomUUID()}`,
                imageUrl: url,
                altText: `${input.title} image ${order + 1}`,
                provider: "URL",
                isPrimary: order === 0,
                displayOrder: order,
              },
            });
          }
          order += 1;
        }
      }

      const publishedAt =
        input.status === "PUBLISHED"
          ? existing.publishedAt || new Date()
          : existing.publishedAt;
      const archivedAt = input.status === "ARCHIVED" ? new Date() : null;

      return tx.property.update({
        where: { id },
        data: {
          referenceId,
          slug,
          title: input.title,
          description: input.description,
          highlights: input.highlights,
          category: input.category,
          propertyType: input.propertyType,
          listingPurpose: input.listingPurpose,
          availability: input.availability,
          furnishing: input.furnishing ?? null,
          price: input.price,
          currency: input.currency,
          bedrooms: input.bedrooms,
          bathrooms: input.bathrooms,
          area: input.area,
          areaUnit: input.areaUnit,
          floorNumber: input.floorNumber,
          totalFloors: input.totalFloors,
          facing: input.facing,
          parkingSpaces: input.parkingSpaces,
          parkingType: input.parkingType,
          address: input.address,
          status: input.status,
          isFeatured: input.isFeatured,
          publishedAt,
          archivedAt,
          locationId: location.id,
          amenities: {
            create: amenityIds.map((amenityId) => ({ amenityId })),
          },
        },
        include: propertyInclude,
      });
    });

    res.status(200).json({
      success: true,
      message: "Property updated successfully.",
      data: serializeProperty(updated),
    });
  })
);

// PATCH /api/admin/properties/:id/status
router.patch(
  "/properties/:id/status",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const { status } = propertyStatusUpdateSchema.parse(req.body);
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Property not found.");

    const updated = await prisma.property.update({
      where: { id },
      data: {
        status,
        ...(status === "PUBLISHED" && !existing.publishedAt
          ? { publishedAt: new Date() }
          : {}),
        archivedAt: status === "ARCHIVED" ? new Date() : null,
      },
      include: propertyInclude,
    });

    res.status(200).json({
      success: true,
      message: `Property status updated to ${status}.`,
      data: serializeProperty(updated),
    });
  })
);

// PATCH /api/admin/properties/:id/featured
router.patch(
  "/properties/:id/featured",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Property not found.");

    const parsed = propertyFeaturedUpdateSchema.safeParse(req.body);
    const nextFeatured = parsed.success
      ? parsed.data.isFeatured
      : !existing.isFeatured;

    const updated = await prisma.property.update({
      where: { id },
      data: { isFeatured: nextFeatured },
      include: propertyInclude,
    });

    res.status(200).json({
      success: true,
      data: serializeProperty(updated),
    });
  })
);

// DELETE /api/admin/properties/:id
router.delete(
  "/properties/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.property.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!existing) throw new AppError(404, "Property not found.");

    await prisma.property.delete({ where: { id } });

    await Promise.all(
      existing.images.map((img) =>
        deleteStoredAsset(img.storageKey, img.provider)
      )
    );

    res.status(200).json({
      success: true,
      message: "Property deleted successfully.",
    });
  })
);

// POST /api/admin/properties/:id/images/upload — Multipart file uploads
router.post(
  "/properties/:id/images/upload",
  upload.array("images", 10),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const property = await prisma.property.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!property) throw new AppError(404, "Property not found.");

    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      throw new AppError(400, "Please attach at least one image file.");
    }

    const reqBaseUrl = `${req.protocol}://${req.get("host")}`;
    const hasPrimary = property.images.some((img) => img.isPrimary);
    let nextOrder =
      property.images.reduce((m, i) => Math.max(m, i.displayOrder), -1) + 1;

    const createdImages = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file) continue;
      const uploaded = await uploadImageBuffer(file, reqBaseUrl);
      const img = await prisma.propertyImage.create({
        data: {
          propertyId: id,
          storageKey: uploaded.storageKey,
          imageUrl: uploaded.imageUrl,
          provider: uploaded.provider,
          altText: `${property.title} photo ${nextOrder + 1}`,
          isPrimary: !hasPrimary && i === 0,
          displayOrder: nextOrder,
        },
      });
      createdImages.push(img);
      nextOrder += 1;
    }

    const refreshed = await prisma.property.findUnique({
      where: { id },
      include: propertyInclude,
    });

    res.status(201).json({
      success: true,
      message: `${createdImages.length} image(s) uploaded.`,
      storageMode: getStorageMode(),
      data: refreshed ? serializeProperty(refreshed) : null,
    });
  })
);

// POST /api/admin/properties/:id/images/url
router.post(
  "/properties/:id/images/url",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const property = await prisma.property.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!property) throw new AppError(404, "Property not found.");

    const input = addImageUrlSchema.parse(req.body);
    const nextOrder =
      property.images.reduce((m, i) => Math.max(m, i.displayOrder), -1) + 1;
    const makePrimary = input.isPrimary || property.images.length === 0;

    await prisma.$transaction(async (tx) => {
      if (makePrimary) {
        await tx.propertyImage.updateMany({
          where: { propertyId: id },
          data: { isPrimary: false },
        });
      }
      await tx.propertyImage.create({
        data: {
          propertyId: id,
          storageKey: `url:${crypto.randomUUID()}`,
          imageUrl: input.imageUrl,
          provider: "URL",
          altText: input.altText || `${property.title} photo`,
          isPrimary: makePrimary,
          displayOrder: nextOrder,
        },
      });
    });

    const refreshed = await prisma.property.findUnique({
      where: { id },
      include: propertyInclude,
    });

    res.status(201).json({
      success: true,
      message: "Image added successfully.",
      data: refreshed ? serializeProperty(refreshed) : null,
    });
  })
);

// PATCH /api/admin/properties/:id/images/:imageId/primary
router.patch(
  "/properties/:id/images/:imageId/primary",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const imageId = String(req.params.imageId);
    const img = await prisma.propertyImage.findFirst({
      where: { id: imageId, propertyId: id },
    });
    if (!img) throw new AppError(404, "Image not found for this property.");

    await prisma.$transaction([
      prisma.propertyImage.updateMany({
        where: { propertyId: id },
        data: { isPrimary: false },
      }),
      prisma.propertyImage.update({
        where: { id: imageId },
        data: { isPrimary: true },
      }),
    ]);

    const refreshed = await prisma.property.findUnique({
      where: { id },
      include: propertyInclude,
    });

    res.status(200).json({
      success: true,
      message: "Primary cover image updated.",
      data: refreshed ? serializeProperty(refreshed) : null,
    });
  })
);

// PATCH /api/admin/properties/:id/images/reorder
router.patch(
  "/properties/:id/images/reorder",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const { orderedIds } = reorderImagesSchema.parse(req.body);

    const existing = await prisma.propertyImage.findMany({
      where: { propertyId: id },
      select: { id: true },
    });
    const validIds = new Set(existing.map((i) => i.id));
    const filtered = orderedIds.filter((oid) => validIds.has(oid));

    await prisma.$transaction(
      filtered.map((imgId, index) =>
        prisma.propertyImage.update({
          where: { id: imgId },
          data: { displayOrder: index },
        })
      )
    );

    const refreshed = await prisma.property.findUnique({
      where: { id },
      include: propertyInclude,
    });

    res.status(200).json({
      success: true,
      message: "Image order updated.",
      data: refreshed ? serializeProperty(refreshed) : null,
    });
  })
);

// DELETE /api/admin/properties/:id/images/:imageId
router.delete(
  "/properties/:id/images/:imageId",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const imageId = String(req.params.imageId);
    const img = await prisma.propertyImage.findFirst({
      where: { id: imageId, propertyId: id },
    });
    if (!img) throw new AppError(404, "Image not found for this property.");

    await prisma.propertyImage.delete({ where: { id: imageId } });
    await deleteStoredAsset(img.storageKey, img.provider);

    if (img.isPrimary) {
      const nextImg = await prisma.propertyImage.findFirst({
        where: { propertyId: id },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      });
      if (nextImg) {
        await prisma.propertyImage.update({
          where: { id: nextImg.id },
          data: { isPrimary: true },
        });
      }
    }

    const refreshed = await prisma.property.findUnique({
      where: { id },
      include: propertyInclude,
    });

    res.status(200).json({
      success: true,
      message: "Image deleted.",
      data: refreshed ? serializeProperty(refreshed) : null,
    });
  })
);

// LOCATIONS ADMIN CRUD
router.get(
  "/locations",
  asyncHandler(async (_req, res) => {
    const rows = await prisma.location.findMany({
      include: { _count: { select: { properties: true } } },
      orderBy: { locality: "asc" },
    });
    res.status(200).json({ success: true, data: rows });
  })
);

router.post(
  "/locations",
  asyncHandler(async (req, res) => {
    const input = locationSchema.parse(req.body);
    const slug = slugify(input.slug || input.locality);
    const created = await prisma.location.create({
      data: {
        slug,
        locality: input.locality,
        city: input.city,
        state: input.state,
        country: input.country,
        description: input.description,
        connectivity: input.connectivity,
      },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.put(
  "/locations/:id",
  asyncHandler(async (req, res) => {
    const input = locationSchema.parse(req.body);
    const updated = await prisma.location.update({
      where: { id: String(req.params.id) },
      data: {
        slug: slugify(input.slug || input.locality),
        locality: input.locality,
        city: input.city,
        state: input.state,
        country: input.country,
        description: input.description,
        connectivity: input.connectivity,
      },
    });
    res.status(200).json({ success: true, data: updated });
  })
);

router.delete(
  "/locations/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const count = await prisma.property.count({ where: { locationId: id } });
    if (count > 0) {
      throw new AppError(
        409,
        `Cannot delete this location while ${count} property listing(s) reference it.`
      );
    }
    await prisma.location.delete({ where: { id } });
    res.status(200).json({ success: true, message: "Location deleted." });
  })
);

// AMENITIES ADMIN CRUD
router.get(
  "/amenities",
  asyncHandler(async (_req, res) => {
    const rows = await prisma.amenity.findMany({ orderBy: { name: "asc" } });
    res.status(200).json({ success: true, data: rows });
  })
);

router.post(
  "/amenities",
  asyncHandler(async (req, res) => {
    const input = amenitySchema.parse(req.body);
    const created = await prisma.amenity.create({ data: input });
    res.status(201).json({ success: true, data: created });
  })
);

router.delete(
  "/amenities/:id",
  asyncHandler(async (req, res) => {
    await prisma.amenity.delete({ where: { id: String(req.params.id) } });
    res.status(200).json({ success: true, message: "Amenity deleted." });
  })
);

export default router;
