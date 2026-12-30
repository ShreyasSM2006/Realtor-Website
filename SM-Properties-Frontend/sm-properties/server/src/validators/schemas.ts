import { z } from "zod";

export const propertyCategoryEnum = z.enum([
  "RESIDENTIAL",
  "COMMERCIAL",
  "LAND",
  "INDUSTRIAL",
]);

export const propertyTypeEnum = z.enum([
  "APARTMENT",
  "VILLA",
  "INDEPENDENT_HOUSE",
  "PLOT",
  "OFFICE",
  "SHOP",
  "SHOWROOM",
  "WAREHOUSE",
  "OTHER",
]);

export const listingPurposeEnum = z.enum(["SALE", "RENT"]);
export const availabilityEnum = z.enum([
  "READY_TO_MOVE",
  "UNDER_CONSTRUCTION",
  "UPCOMING",
]);
export const furnishingEnum = z.enum([
  "FURNISHED",
  "SEMI_FURNISHED",
  "UNFURNISHED",
]);
export const propertyStatusEnum = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const inquiryStatusEnum = z.enum(["NEW", "CONTACTED", "CLOSED"]);
export const submissionStatusEnum = z.enum([
  "PENDING",
  "REVIEWED",
  "LISTED",
  "REJECTED",
]);
export const siteVisitStatusEnum = z.enum([
  "REQUESTED",
  "SCHEDULED",
  "COMPLETED",
  "CANCELLED",
]);

const optionalNullableNumber = z
  .preprocess((val) => {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : NaN;
  }, z.number().finite("Must be a valid number").nullable())
  .optional()
  .transform((v) => v ?? null);

const optionalTrimmedString = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

const safeHttpUrl = z
  .string()
  .trim()
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    "Image URL must be a valid http(s) URL"
  );

export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(20, "Phone number is too long")
  .regex(/^[0-9+\-\s()]{7,20}$/, "Please enter a valid phone number");

export const propertyInputSchema = z.object({
  referenceId: z.string().trim().max(40).optional(),
  slug: z.string().trim().max(120).optional(),
  title: z.string().trim().min(2, "Title is required").max(160),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  highlights: z.array(z.string().trim().min(1).max(200)).max(15).optional().default([]),
  category: propertyCategoryEnum,
  propertyType: propertyTypeEnum,
  listingPurpose: listingPurposeEnum.default("SALE"),
  availability: availabilityEnum.default("READY_TO_MOVE"),
  furnishing: z
    .preprocess(
      (v) => (v === "" || v === undefined ? null : v),
      furnishingEnum.nullable()
    )
    .optional()
    .transform((v) => v ?? null),
  price: optionalNullableNumber.refine(
    (v) => v === null || v >= 0,
    "Price cannot be negative"
  ),
  currency: z.string().trim().max(8).optional().default("INR"),
  bedrooms: optionalNullableNumber.refine(
    (v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 50),
    "Bedrooms must be a non-negative integer"
  ),
  bathrooms: optionalNullableNumber.refine(
    (v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 50),
    "Bathrooms must be a non-negative integer"
  ),
  area: optionalNullableNumber.refine(
    (v) => v === null || v >= 0,
    "Area cannot be negative"
  ),
  areaUnit: z.enum(["SQ_FT", "SQ_M", "ACRE", "HECTARE"]).optional().default("SQ_FT"),
  floorNumber: optionalNullableNumber.refine(
    (v) => v === null || (Number.isInteger(v) && v >= -5 && v <= 200),
    "Invalid floor number"
  ),
  totalFloors: optionalNullableNumber.refine(
    (v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 200),
    "Invalid total floors"
  ),
  facing: optionalTrimmedString,
  parkingSpaces: optionalNullableNumber.refine(
    (v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 100),
    "Invalid parking count"
  ),
  parkingType: optionalTrimmedString,
  address: optionalTrimmedString,
  locality: z.string().trim().min(2, "Locality is required").max(120),
  city: z.string().trim().min(2, "City is required").max(100).default("Thane"),
  state: z.string().trim().min(2, "State is required").max(100).default("Maharashtra"),
  country: z.string().trim().min(2).max(100).default("India"),
  locationId: z.string().uuid().optional(),
  status: propertyStatusEnum.default("DRAFT"),
  isFeatured: z.boolean().default(false),
  amenities: z.array(z.string().trim().min(1).max(80)).max(50).optional().default([]),
  imageUrls: z.array(safeHttpUrl).max(20).optional(),
});

export const propertyStatusUpdateSchema = z.object({
  status: propertyStatusEnum,
});

export const propertyFeaturedUpdateSchema = z.object({
  isFeatured: z.boolean(),
});

export const addImageUrlSchema = z.object({
  imageUrl: safeHttpUrl,
  altText: z.string().trim().max(200).optional(),
  isPrimary: z.boolean().optional(),
});

export const reorderImagesSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1).max(50),
});

export const inquiryCreateSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  phone: phoneSchema,
  topic: z.string().trim().max(120).optional().nullable(),
  source: z.string().trim().max(40).optional().default("WEBSITE"),
  message: z.string().trim().max(3000).optional().nullable(),
  propertyId: z.string().trim().optional().nullable(),
  propertyReference: z.string().trim().optional().nullable(),
  website: z.string().optional(), // honeypot anti-spam field
});

export const inquiryUpdateSchema = z.object({
  status: inquiryStatusEnum.optional(),
  internalNotes: z.string().trim().max(3000).optional().nullable(),
});

export const siteVisitCreateSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  phone: phoneSchema,
  propertyId: z.string().trim().optional().nullable(),
  propertyTitle: z.string().trim().max(200).optional().nullable(),
  propertyReference: z.string().trim().max(50).optional().nullable(),
  visitDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Visit date must be in YYYY-MM-DD format"),
  visitTime: z.string().trim().max(20).optional().nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  status: siteVisitStatusEnum.optional(),
  website: z.string().optional(), // honeypot anti-spam field
});

export const siteVisitUpdateSchema = z.object({
  customerName: z.string().trim().min(2).max(120).optional(),
  email: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal(""))
    .nullable()
    .transform((v) => (v ? v : null)),
  phone: phoneSchema.optional(),
  propertyId: z.string().trim().optional().nullable(),
  propertyTitle: z.string().trim().max(200).optional().nullable(),
  propertyReference: z.string().trim().max(50).optional().nullable(),
  visitDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  visitTime: z.string().trim().max(20).optional().nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  status: siteVisitStatusEnum.optional(),
});

export const ownerSubmissionCreateSchema = z.object({
  ownerName: z.string().trim().min(2, "Please enter your name").max(120),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  phone: phoneSchema,
  propertyType: propertyTypeEnum,
  propertyTitle: z.string().trim().max(160).optional().nullable(),
  location: z.string().trim().min(2, "Please enter the property location").max(200),
  category: propertyCategoryEnum.default("RESIDENTIAL"),
  listingPurpose: listingPurposeEnum.default("SALE"),
  furnishing: z
    .preprocess(
      (v) => (v === "" || v === undefined ? null : v),
      furnishingEnum.nullable()
    )
    .optional()
    .transform((v) => v ?? null),
  bedrooms: optionalNullableNumber.refine(
    (v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 50),
    "Invalid bedrooms value"
  ),
  area: optionalNullableNumber.refine(
    (v) => v === null || v >= 0,
    "Area cannot be negative"
  ),
  expectedPrice: optionalNullableNumber.refine(
    (v) => v === null || v >= 0,
    "Expected price cannot be negative"
  ),
  ownershipStatus: z.string().trim().max(100).optional().nullable(),
  timeline: z.string().trim().max(100).optional().nullable(),
  details: z.string().trim().max(3000).optional().nullable(),
  website: z.string().optional(), // honeypot anti-spam field
});

export const ownerSubmissionUpdateSchema = z.object({
  status: submissionStatusEnum.optional(),
  internalNotes: z.string().trim().max(3000).optional().nullable(),
});

export const locationSchema = z.object({
  locality: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2).max(100).default("Thane"),
  state: z.string().trim().min(2).max(100).default("Maharashtra"),
  country: z.string().trim().min(2).max(100).default("India"),
  description: optionalTrimmedString,
  connectivity: optionalTrimmedString,
});

export const amenitySchema = z.object({
  name: z.string().trim().min(2).max(80),
  icon: optionalTrimmedString,
});

export const settingsUpdateSchema = z.object({
  businessName: z.string().trim().min(2).max(120).optional(),
  representativeName: z.string().trim().min(2).max(120).optional(),
  businessEmail: z.string().trim().email().max(160).optional(),
  businessPhone: z.string().trim().max(40).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  businessAddress: z.string().trim().max(300).optional(),
  businessHours: z.string().trim().max(120).optional(),
  notifyEnquiries: z.boolean().optional(),
  notifySiteVisits: z.boolean().optional(),
  notifyOwnerSubmissions: z.boolean().optional(),
  showFeaturedProperties: z.boolean().optional(),
  showTestimonials: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
});

export const adminProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
});

export const adminPasswordUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(12, "New password must be at least 12 characters long").max(128),
});
