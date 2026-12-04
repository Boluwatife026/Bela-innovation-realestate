import { z } from "zod";

const PRIVATE_HOST_REGEX =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[::1\])/i;

export const safeImageUrlSchema = z
  .string()
  .trim()
  .url("Image must be a valid URL")
  .max(1000, "Image URL is too long")
  .refine((val) => {
    try {
      const parsed = new URL(val);
      if (parsed.protocol !== "https:") return false;
      if (PRIVATE_HOST_REGEX.test(parsed.hostname)) return false;
      return true;
    } catch {
      return false;
    }
  }, "Image URL must use HTTPS and a public host");

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(120, "Email is too long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long")
    .refine(
      (p) => /[A-Za-z]/.test(p) && /\d/.test(p),
      "Password must include at least one letter and one number"
    ),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(120),
  password: z.string().min(1, "Password is required").max(128),
  role: z.enum(["user", "staff"]).optional(),
});

export const createPropertySchema = z.object({
  title: z.string().trim().min(4, "Title is too short").max(140),
  listingType: z.enum(["rent", "sale"]),
  category: z.enum([
    "Apartments",
    "Duplexes",
    "Studios",
    "Short-Let",
    "Villas",
  ]),
  price: z.number().finite().positive().max(100_000_000_000),
  pricePeriod: z.enum(["year", "month", "night", "sale"]),
  city: z.enum(["Lagos", "Abuja"]),
  neighborhood: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(200),
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  bedrooms: z.number().int().min(0).max(30),
  bathrooms: z.number().int().min(0).max(30),
  areaSqft: z.number().int().min(100).max(500_000),
  images: z.array(safeImageUrlSchema).min(1, "At least one HTTPS image URL is required").max(12),
  amenities: z.array(z.string().trim().min(1).max(60)).max(24),
  description: z.string().trim().min(10).max(3000),
  landlordName: z.string().trim().min(2).max(100).optional(),
  publishVerified: z.boolean().optional(),
});

export const updatePropertySchema = z.object({
  title: z.string().trim().min(4).max(140).optional(),
  listingType: z.enum(["rent", "sale"]).optional(),
  category: z
    .enum(["Apartments", "Duplexes", "Studios", "Short-Let", "Villas"])
    .optional(),
  price: z.number().finite().positive().max(100_000_000_000).optional(),
  pricePeriod: z.enum(["year", "month", "night", "sale"]).optional(),
  city: z.enum(["Lagos", "Abuja"]).optional(),
  neighborhood: z.string().trim().min(2).max(80).optional(),
  address: z.string().trim().min(5).max(200).optional(),
  lat: z.number().finite().min(-90).max(90).optional(),
  lng: z.number().finite().min(-180).max(180).optional(),
  bedrooms: z.number().int().min(0).max(30).optional(),
  bathrooms: z.number().int().min(0).max(30).optional(),
  areaSqft: z.number().int().min(100).max(500_000).optional(),
  availability: z.enum(["Available", "Rented", "Sold"]).optional(),
  verificationStatus: z.enum(["verified", "pending", "rejected"]).optional(),
  verificationNote: z.string().trim().max(500).optional(),
  images: z.array(safeImageUrlSchema).min(1).max(12).optional(),
  amenities: z.array(z.string().trim().min(1).max(60)).max(24).optional(),
  description: z.string().trim().min(10).max(3000).optional(),
});

export const toggleSavedSchema = z.object({
  propertyId: z.string().trim().min(2).max(40),
});

export const createThreadSchema = z.object({
  propertyId: z.string().trim().min(2).max(40),
  initialMessage: z.string().trim().min(1).max(1000).optional(),
});

export const sendMessageSchema = z.object({
  text: z.string().trim().min(1, "Message cannot be empty").max(1500),
});
