import { z } from "zod";
import { FACILITY_OPTIONS, ROOMS_PAGE_SIZE } from "../constants.js";

export const roomImageSchema = z.object({
  id: z.string().uuid().optional(),
  url: z.string().url("Invalid image URL"),
  description: z.string().max(255).optional().nullable(),
  display_order: z.number().int().min(0).default(0),
});

export const createRoomSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  shortDescription: z.string().trim().min(5, "Short description must be at least 5 characters").max(200),
  size: z.coerce.number().int().positive("Size must be positive in sqm"),
  roomsCount: z.coerce.number().int().min(1, "Rooms count must be at least 1").default(1),
  bathrooms: z.coerce.number().int().min(1, "Bathrooms count must be at least 1").default(1),
  price: z.coerce.number().positive("Price must be greater than 0"),
  city: z.string().trim().min(2, "City is required"),
  area: z.string().trim().min(2, "Area/Neighborhood is required"),
  facilities: z.array(z.string()).default([]),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  images: z.array(roomImageSchema).optional().default([]),
  videoUrl: z.string().url("Invalid video URL").optional().nullable(),
});

export const updateRoomSchema = createRoomSchema.partial().extend({
  isAvailable: z.boolean().optional(),
});

export const roomQuerySchema = z.object({
  city: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minSize: z.coerce.number().min(0).optional(),
  maxSize: z.coerce.number().min(0).optional(),
  rooms: z.coerce.number().int().min(1).optional(),
  bathrooms: z.coerce.number().int().min(1).optional(),
  facilities: z.union([z.string().transform((f) => [f]), z.array(z.string())]).optional(),
  q: z.string().trim().optional(), // full text / fuzzy search
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(ROOMS_PAGE_SIZE),
  sort: z.enum(["newest", "price_asc", "price_desc", "featured", "near_me"]).default("featured"),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().positive().max(100).default(10).optional(),
  // Bounding box: sw_lat, sw_lng, ne_lat, ne_lng
  swLat: z.coerce.number().min(-90).max(90).optional(),
  swLng: z.coerce.number().min(-180).max(180).optional(),
  neLat: z.coerce.number().min(-90).max(90).optional(),
  neLng: z.coerce.number().min(-180).max(180).optional(),
});

