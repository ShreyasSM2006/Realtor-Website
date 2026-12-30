import { Router } from "express";
import { prisma } from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { propertyInclude, serializeProperty, slugify } from "../utils/format.js";

const router = Router();

function parseListParam(raw: unknown): string[] {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : [raw];
  return arr
    .flatMap((v) => String(v).split(","))
    .map((s) => s.trim())
    .filter(Boolean);
}

function parsePositiveNum(raw: unknown): number | undefined {
  if (raw === undefined || raw === null || raw === "") return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return n;
}

// GET /api/properties — Public listing search & filter (PUBLISHED only)
router.get(
  "/properties",
  asyncHandler(async (req, res) => {
    const q = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const category =
      typeof req.query.category === "string"
        ? req.query.category.toUpperCase()
        : "";
    const propertyType =
      typeof req.query.propertyType === "string"
        ? req.query.propertyType.toUpperCase()
        : "";
    const listingPurpose =
      typeof req.query.listingPurpose === "string"
        ? req.query.listingPurpose.toUpperCase()
        : "";
    const availability =
      typeof req.query.availability === "string"
        ? req.query.availability.toUpperCase()
        : "";
    const furnishing =
      typeof req.query.furnishing === "string"
        ? req.query.furnishing.toUpperCase()
        : "";
    const featured = req.query.featured;
    const locations = parseListParam(req.query.location);
    const bedroomsList = parseListParam(req.query.bedrooms);
    const amenities = parseListParam(req.query.amenities);
    const minPrice = parsePositiveNum(req.query.minPrice);
    const maxPrice = parsePositiveNum(req.query.maxPrice);
    const minArea = parsePositiveNum(req.query.minArea);
    const maxArea = parsePositiveNum(req.query.maxArea);
    const bathrooms = parsePositiveNum(req.query.bathrooms);
    const sort = typeof req.query.sort === "string" ? req.query.sort : "newest";

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 24));
    const skip = (page - 1) * limit;

    const where: Prisma.PropertyWhereInput = {
      status: "PUBLISHED",
    };

    const andFilters: Prisma.PropertyWhereInput[] = [];

    if (
      category === "RESIDENTIAL" ||
      category === "COMMERCIAL" ||
      category === "LAND" ||
      category === "INDUSTRIAL"
    ) {
      where.category = category;
    }
    if (
      propertyType === "APARTMENT" ||
      propertyType === "VILLA" ||
      propertyType === "INDEPENDENT_HOUSE" ||
      propertyType === "PLOT" ||
      propertyType === "OFFICE" ||
      propertyType === "SHOP" ||
      propertyType === "SHOWROOM" ||
      propertyType === "WAREHOUSE" ||
      propertyType === "OTHER"
    ) {
      where.propertyType = propertyType;
    }
    if (listingPurpose === "SALE" || listingPurpose === "RENT") {
      where.listingPurpose = listingPurpose;
    }
    if (
      availability === "READY_TO_MOVE" ||
      availability === "UNDER_CONSTRUCTION" ||
      availability === "UPCOMING"
    ) {
      where.availability = availability;
    }
    if (
      furnishing === "FURNISHED" ||
      furnishing === "SEMI_FURNISHED" ||
      furnishing === "UNFURNISHED"
    ) {
      where.furnishing = furnishing;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }

    if (locations.length > 0) {
      andFilters.push({
        location: {
          OR: locations.flatMap((loc) => [
            { slug: { equals: loc.toLowerCase() } },
            { locality: { equals: loc, mode: "insensitive" } },
            { locality: { contains: loc.replace(/-/g, " "), mode: "insensitive" } },
          ]),
        },
      });
    }

    if (bedroomsList.length > 0) {
      const bhkConditions: Prisma.PropertyWhereInput[] = [];
      for (const b of bedroomsList) {
        if (b.toLowerCase() === "commercial" || b === "0") {
          bhkConditions.push({ category: "COMMERCIAL" });
        } else if (b === "5+" || b === "5") {
          bhkConditions.push({ bedrooms: { gte: 5 } });
        } else {
          const n = Number(b);
          if (Number.isInteger(n) && n > 0) {
            bhkConditions.push({ bedrooms: n });
          }
        }
      }
      if (bhkConditions.length > 0) {
        andFilters.push({ OR: bhkConditions });
      }
    }

    if (bathrooms !== undefined) {
      where.bathrooms = { gte: Math.floor(bathrooms) };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {
        ...(minPrice !== undefined ? { gte: minPrice } : {}),
        ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
      };
    }

    if (minArea !== undefined || maxArea !== undefined) {
      where.area = {
        ...(minArea !== undefined ? { gte: minArea } : {}),
        ...(maxArea !== undefined ? { lte: maxArea } : {}),
      };
    }

    if (amenities.length > 0) {
      for (const amenityName of amenities) {
        andFilters.push({
          amenities: {
            some: {
              amenity: {
                name: { equals: amenityName, mode: "insensitive" },
              },
            },
          },
        });
      }
    }

    if (q) {
      andFilters.push({
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { referenceId: { contains: q, mode: "insensitive" } },
          { address: { contains: q, mode: "insensitive" } },
          {
            location: {
              OR: [
                { locality: { contains: q, mode: "insensitive" } },
                { city: { contains: q, mode: "insensitive" } },
              ],
            },
          },
        ],
      });
    }

    if (andFilters.length > 0) {
      where.AND = andFilters;
    }

    let orderBy: Prisma.PropertyOrderByWithRelationInput[] = [
      { publishedAt: "desc" },
      { createdAt: "desc" },
    ];
    if (sort === "price-low") orderBy = [{ price: "asc" }, { createdAt: "desc" }];
    else if (sort === "price-high")
      orderBy = [{ price: "desc" }, { createdAt: "desc" }];
    else if (sort === "area") orderBy = [{ area: "desc" }, { createdAt: "desc" }];

    const [total, rows] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        include: propertyInclude,
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    res.status(200).json({
      success: true,
      data: rows.map(serializeProperty),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  })
);

// GET /api/properties/featured
router.get(
  "/properties/featured",
  asyncHandler(async (_req, res) => {
    const rows = await prisma.property.findMany({
      where: { status: "PUBLISHED", isFeatured: true },
      include: propertyInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 6,
    });
    res.status(200).json({
      success: true,
      data: rows.map(serializeProperty),
    });
  })
);

// GET /api/properties/recent
router.get(
  "/properties/recent",
  asyncHandler(async (_req, res) => {
    const rows = await prisma.property.findMany({
      where: { status: "PUBLISHED" },
      include: propertyInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 6,
    });
    res.status(200).json({
      success: true,
      data: rows.map(serializeProperty),
    });
  })
);

// GET /api/properties/:slug/related
router.get(
  "/properties/:slug/related",
  asyncHandler(async (req, res) => {
    const slugParam = String(req.params.slug || "");
    const current = await prisma.property.findFirst({
      where: { slug: slugParam, status: "PUBLISHED" },
      select: { id: true, locationId: true, category: true },
    });

    if (!current) {
      throw new AppError(404, "Property not found.");
    }

    const sameLoc = await prisma.property.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: current.id },
        locationId: current.locationId,
      },
      include: propertyInclude,
      take: 3,
      orderBy: { createdAt: "desc" },
    });

    const excludeIds = [current.id, ...sameLoc.map((p) => p.id)];
    const sameCat =
      sameLoc.length < 3
        ? await prisma.property.findMany({
            where: {
              status: "PUBLISHED",
              id: { notIn: excludeIds },
              category: current.category,
            },
            include: propertyInclude,
            take: 3 - sameLoc.length,
            orderBy: { createdAt: "desc" },
          })
        : [];

    const excludeIds2 = [...excludeIds, ...sameCat.map((p) => p.id)];
    const fallback =
      sameLoc.length + sameCat.length < 3
        ? await prisma.property.findMany({
            where: {
              status: "PUBLISHED",
              id: { notIn: excludeIds2 },
            },
            include: propertyInclude,
            take: 3 - sameLoc.length - sameCat.length,
            orderBy: { createdAt: "desc" },
          })
        : [];

    const combined = [...sameLoc, ...sameCat, ...fallback].slice(0, 3);
    res.status(200).json({
      success: true,
      data: combined.map(serializeProperty),
    });
  })
);

// GET /api/properties/:slug — Public detail (PUBLISHED only)
router.get(
  "/properties/:slug",
  asyncHandler(async (req, res) => {
    const slugParam = String(req.params.slug || "");
    const row = await prisma.property.findFirst({
      where: { slug: slugParam, status: "PUBLISHED" },
      include: propertyInclude,
    });

    if (!row) {
      throw new AppError(404, "Property not found.");
    }

    res.status(200).json({
      success: true,
      data: serializeProperty(row),
    });
  })
);

// GET /api/locations — Public localities with published property counts
router.get(
  "/locations",
  asyncHandler(async (_req, res) => {
    const locations = await prisma.location.findMany({
      include: {
        _count: {
          select: {
            properties: {
              where: { status: "PUBLISHED" },
            },
          },
        },
      },
      orderBy: { locality: "asc" },
    });

    res.status(200).json({
      success: true,
      data: locations.map((loc) => ({
        id: loc.id,
        slug: loc.slug || slugify(loc.locality),
        locality: loc.locality,
        city: loc.city,
        state: loc.state,
        country: loc.country,
        description: loc.description,
        connectivity: loc.connectivity,
        propertyCount: loc._count.properties,
      })),
    });
  })
);

// GET /api/amenities
router.get(
  "/amenities",
  asyncHandler(async (_req, res) => {
    const amenities = await prisma.amenity.findMany({
      orderBy: { name: "asc" },
    });
    res.status(200).json({ success: true, data: amenities });
  })
);

// GET /api/settings/public — Safe public website configuration
router.get(
  "/settings/public",
  asyncHandler(async (_req, res) => {
    const settings = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    res.status(200).json({
      success: true,
      data: {
        businessName: settings.businessName,
        representativeName: settings.representativeName,
        businessEmail: settings.businessEmail,
        businessPhone: settings.businessPhone,
        whatsappNumber: settings.whatsappNumber,
        businessAddress: settings.businessAddress,
        businessHours: settings.businessHours,
        showFeaturedProperties: settings.showFeaturedProperties,
        showTestimonials: settings.showTestimonials,
        maintenanceMode: settings.maintenanceMode,
      },
    });
  })
);

export default router;
