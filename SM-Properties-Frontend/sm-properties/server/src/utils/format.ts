import crypto from "node:crypto";
import type { Prisma } from "../generated/prisma/client.js";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function generateReferenceId(prefix = "SM"): string {
  const num = Math.floor(100 + Math.random() * 900);
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}${num}${rand}`;
}

export function decimalToNumber(
  value: Prisma.Decimal | number | null | undefined
): number | null {
  if (value === null || value === undefined) return null;
  const n = typeof value === "number" ? value : Number(value.toString());
  return Number.isFinite(n) ? n : null;
}

export function formatPriceLabel(
  price: number | null,
  purpose: "SALE" | "RENT"
): string {
  if (price === null || price <= 0) return "Price on request";
  if (purpose === "RENT") {
    return `₹${price.toLocaleString("en-IN")} / month`;
  }
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1")} L`;
  }
  return `₹${price.toLocaleString("en-IN")}`;
}

export const propertyInclude = {
  location: true,
  images: {
    orderBy: [{ isPrimary: "desc" as const }, { displayOrder: "asc" as const }, { createdAt: "asc" as const }],
  },
  amenities: {
    include: { amenity: true },
  },
} satisfies Prisma.PropertyInclude;

export type PropertyWithRelations = Prisma.PropertyGetPayload<{
  include: typeof propertyInclude;
}>;

export function serializeProperty(p: PropertyWithRelations) {
  const price = decimalToNumber(p.price);
  const area = decimalToNumber(p.area);
  const sortedImages = [...p.images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return a.createdAt.getTime() - b.createdAt.getTime();
  });

  return {
    id: p.id,
    referenceId: p.referenceId,
    slug: p.slug,
    title: p.title,
    description: p.description,
    highlights: p.highlights ?? [],
    category: p.category,
    propertyType: p.propertyType,
    listingPurpose: p.listingPurpose,
    availability: p.availability,
    furnishing: p.furnishing,
    price,
    priceLabel: formatPriceLabel(price, p.listingPurpose),
    currency: p.currency,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    area,
    areaUnit: p.areaUnit,
    floorNumber: p.floorNumber,
    totalFloors: p.totalFloors,
    facing: p.facing,
    parkingSpaces: p.parkingSpaces,
    parkingType: p.parkingType,
    address: p.address,
    status: p.status,
    isFeatured: p.isFeatured,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    archivedAt: p.archivedAt?.toISOString() ?? null,
    locationId: p.locationId,
    location: {
      id: p.location.id,
      slug: p.location.slug || slugify(p.location.locality),
      locality: p.location.locality,
      city: p.location.city,
      state: p.location.state,
      country: p.location.country,
      description: p.location.description,
      connectivity: p.location.connectivity,
    },
    images: sortedImages.map((img) => ({
      id: img.id,
      storageKey: img.storageKey,
      imageUrl: img.imageUrl || "",
      altText: img.altText || p.title,
      provider: img.provider,
      isPrimary: img.isPrimary,
      displayOrder: img.displayOrder,
    })),
    amenities: p.amenities.map((pa) => ({
      id: pa.amenity.id,
      name: pa.amenity.name,
      icon: pa.amenity.icon,
    })),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}
