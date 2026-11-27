import { z } from "zod";
import {
  RoommateListingType,
  RoommateAccommodationType,
  RoommateProfileCategory,
  RoommateListingStatus,
  RoommateApplicationStatus,
} from "../enums.js";

export const roommatePreferenceSchema = z.object({
  smoking: z.string().optional().nullable(),
  pets: z.string().optional().nullable(),
  cleanliness: z.string().optional().nullable(),
  sleepSchedule: z.string().optional().nullable(),
  guests: z.string().optional().nullable(),
  workSchedule: z.string().optional().nullable(),
  sharedKitchen: z.string().optional().nullable(),
  livingEnvironment: z.string().optional().nullable(),
  preferredGender: z.string().optional().nullable(),
  preferredCategory: z.nativeEnum(RoommateProfileCategory).optional().nullable(),
  smokingAllowed: z.boolean().optional(),
  petsAllowed: z.boolean().optional(),
  drinkingAllowed: z.boolean().optional(),
  cleanlinessLevel: z.string().optional().nullable(),
  dietaryPreference: z.string().optional().nullable(),
  workStatus: z.string().optional().nullable(),
  guestPolicy: z.string().optional().nullable(),
  languagesSpoken: z.array(z.string()).optional(),
  ageRangeMin: z.number().optional().nullable(),
  ageRangeMax: z.number().optional().nullable(),
  studyOrWorkHabits: z.string().optional().nullable(),
});

export const baseRoommateListingSchema = z.object({
  listingType: z.nativeEnum(RoommateListingType),
  title: z.string().min(5, "Title must be at least 5 characters").max(120),
  description: z.string().min(20, "Description must be at least 20 characters").max(3000),
  city: z.string().min(2, "City is required").max(100),
  area: z.string().max(100).optional(),
  subcity: z.string().max(100).optional().nullable(),
  neighborhood: z.string().max(100).optional().nullable(),
  woreda: z.string().max(100).optional().nullable(),
  kebele: z.string().max(100).optional().nullable(),
  specificArea: z.string().max(150).optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  accommodationType: z.nativeEnum(RoommateAccommodationType).default(RoommateAccommodationType.SHARED_ROOM),
  totalRent: z.number().positive("Total rent must be positive").optional(),
  totalMonthlyRent: z.number().positive().optional(),
  monthlyContribution: z.number().positive("Monthly contribution must be positive"),
  depositAmount: z.number().nonnegative().optional().default(0),
  securityDeposit: z.number().nonnegative().optional().nullable(),
  utilityExpenses: z.number().nonnegative().optional().default(0),
  utilitiesIncluded: z.boolean().optional().default(false),
  estimatedUtilities: z.number().nonnegative().optional().nullable(),
  splitRule: z.string().optional().default("EQUAL"),
  availableSpaces: z.number().int().min(1, "Available spaces must be at least 1").optional(),
  currentOccupants: z.number().int().min(0).optional().default(1),
  occupantsCurrent: z.number().int().nonnegative().optional().default(1),
  maxOccupants: z.number().int().min(1).optional().default(2),
  occupantsTotal: z.number().int().positive().optional().default(2),
  bedrooms: z.number().int().min(1).optional().default(1),
  bedroomCount: z.number().int().nonnegative().optional().nullable(),
  bathrooms: z.number().int().min(1).optional().default(1),
  bathroomCount: z.number().int().nonnegative().optional().nullable(),
  isFurnished: z.boolean().default(false),
  hasPrivateBathroom: z.boolean().optional().default(false),
  hasWifi: z.boolean().optional().default(false),
  hasParking: z.boolean().optional().default(false),
  hasKitchenAccess: z.boolean().optional().default(true),
  hasLaundry: z.boolean().optional().default(false),
  hasWaterReserve: z.boolean().optional().default(false),
  hasBackupGenerator: z.boolean().optional().default(false),
  amenities: z.array(z.string()).default([]),
  moveInDate: z.string().optional().nullable(),
  availableFrom: z.string().optional().nullable(),
  durationOfStay: z.string().max(60).optional().nullable(),
  leaseDurationMonths: z.number().int().positive().optional().nullable(),
  isNegotiable: z.boolean().optional().default(false),
  profileCategory: z.nativeEnum(RoommateProfileCategory).default(RoommateProfileCategory.OTHER),
  permissionConfirmed: z.boolean().default(true),
  images: z.array(z.string()).default([]),
  videoUrl: z.string().url("Invalid video URL").optional().nullable(),
  preferences: roommatePreferenceSchema.optional(),
});

export const createRoommateListingSchema = baseRoommateListingSchema
  .transform((data: any) => {
    const totalRent = data.totalRent ?? data.totalMonthlyRent ?? data.monthlyContribution;
    const currentOccupants = data.currentOccupants ?? data.occupantsCurrent ?? 1;
    const occupantsTotal = data.occupantsTotal ?? data.maxOccupants ?? 2;
    const availableSpaces =
      data.availableSpaces ?? Math.max(1, occupantsTotal - currentOccupants);
    const maxOccupants = Math.max(currentOccupants + availableSpaces, occupantsTotal);
    const area = data.area || data.subcity || data.specificArea || data.city;
    const moveInDate = data.moveInDate || data.availableFrom;

    return {
      ...data,
      totalRent,
      totalMonthlyRent: totalRent,
      currentOccupants,
      occupantsCurrent: currentOccupants,
      availableSpaces,
      maxOccupants,
      occupantsTotal: maxOccupants,
      area,
      moveInDate,
    };
  })
  .refine(
    (data: any) => Number(data.monthlyContribution) <= Number(data.totalRent),
    {
      message: "Monthly contribution per person cannot exceed total monthly rent",
      path: ["monthlyContribution"],
    }
  );

export const updateRoommateListingSchema = baseRoommateListingSchema.partial();

export const roommateSearchQuerySchema = z.object({
  listingType: z.nativeEnum(RoommateListingType).optional(),
  city: z.string().optional(),
  area: z.string().optional(),
  subcity: z.string().optional(),
  neighborhood: z.string().optional(),
  minBudget: z.coerce.number().positive().optional(),
  maxBudget: z.coerce.number().positive().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  accommodationType: z.nativeEnum(RoommateAccommodationType).optional(),
  availableSpaces: z.coerce.number().int().positive().optional(),
  profileCategory: z.nativeEnum(RoommateProfileCategory).optional(),
  gender: z.string().optional(),
  isFurnished: z
    .string()
    .transform((val) => val === "true")
    .or(z.boolean())
    .optional(),
  hasPrivateBathroom: z.coerce.boolean().optional(),
  hasWifi: z.coerce.boolean().optional(),
  smoking: z.string().optional(),
  pets: z.string().optional(),
  cleanliness: z.string().optional(),
  livingEnvironment: z.string().optional(),
  smokingAllowed: z.coerce.boolean().optional(),
  petsAllowed: z.coerce.boolean().optional(),
  availableBefore: z.string().optional(),
  sortBy: z.string().optional().default("newest"),
  cursor: z.string().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createRoommateApplicationSchema = z
  .object({
    introduction: z.string().min(10, "Introduction must be at least 10 characters").max(2000).optional(),
    introductionMessage: z.string().min(10).max(2000).optional(),
    proposedContribution: z.number().positive().optional(),
    proposedMonthlyBudget: z.number().positive().optional(),
    intendedMoveInDate: z.string().optional(),
    proposedMoveInDate: z.string().optional(),
    requirements: z.string().max(1000).optional(),
    lifestyleSummary: z.string().max(1000).optional(),
    contactPhone: z.string().optional(),
    contactEmail: z.string().email().optional(),
    viewingRequested: z.boolean().default(false),
  })
  .transform((data: any) => ({
    ...data,
    introduction: data.introduction || data.introductionMessage || "Interested in sharing this room",
    proposedContribution: data.proposedContribution || data.proposedMonthlyBudget || 0,
    intendedMoveInDate: data.intendedMoveInDate || data.proposedMoveInDate,
  }));

export const updateRoommateApplicationStatusSchema = z.object({
  status: z
    .nativeEnum(RoommateApplicationStatus)
    .or(z.enum([RoommateApplicationStatus.ACCEPTED, RoommateApplicationStatus.REJECTED])),
  hostNotes: z.string().max(500).optional(),
  rejectionReason: z.string().max(500).optional(),
});

export const createRoommateReportSchema = z.object({
  reason: z.string().min(3, "Reason is required").max(100),
  details: z.string().max(1000).optional(),
});

export const updateAdminRoommateStatusSchema = z.object({
  status: z.nativeEnum(RoommateListingStatus).or(
    z.enum([
      RoommateListingStatus.APPROVED,
      RoommateListingStatus.REJECTED,
      RoommateListingStatus.SUSPENDED,
    ])
  ),
  adminNotes: z.string().max(1000).optional(),
});

export type CreateRoommateListingInput = z.infer<typeof createRoommateListingSchema>;
export type UpdateRoommateListingInput = z.infer<typeof updateRoommateListingSchema>;
export type RoommateSearchQuery = z.infer<typeof roommateSearchQuerySchema>;
export type CreateRoommateApplicationInput = z.infer<typeof createRoommateApplicationSchema>;
export type UpdateRoommateApplicationStatusInput = z.infer<typeof updateRoommateApplicationStatusSchema>;
export type CreateRoommateReportInput = z.infer<typeof createRoommateReportSchema>;
export type UpdateAdminRoommateStatusInput = z.infer<typeof updateAdminRoommateStatusSchema>;
