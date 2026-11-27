import {
  RoommateListingType,
  RoommateAccommodationType,
  RoommateProfileCategory,
  RoommateListingStatus,
  RoommateApplicationStatus,
} from "@yegnabet/shared";

export {
  RoommateListingType,
  RoommateAccommodationType,
  RoommateProfileCategory,
  RoommateListingStatus,
  RoommateApplicationStatus,
};

export interface RoommatePreferences {
  id?: string;
  listingId?: string;
  preferredGender?: string | null;
  smokingAllowed: boolean;
  petsAllowed: boolean;
  drinkingAllowed: boolean;
  cleanlinessLevel?: string | null;
  sleepSchedule?: string | null;
  dietaryPreference?: string | null;
  workStatus?: string | null;
  guestPolicy?: string | null;
  languagesSpoken: string[];
  ageRangeMin?: number | null;
  ageRangeMax?: number | null;
  studyOrWorkHabits?: string | null;
}

export interface RoommateListing {
  id: string;
  userId: string;
  listingType: RoommateListingType;
  profileCategory: RoommateProfileCategory;
  title: string;
  description: string;
  city: string;
  subcity?: string | null;
  woreda?: string | null;
  kebele?: string | null;
  specificArea?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  totalMonthlyRent: number;
  monthlyContribution: number;
  utilitiesIncluded: boolean;
  estimatedUtilities?: number | null;
  securityDeposit?: number | null;
  splitRule: string;
  accommodationType: RoommateAccommodationType;
  bedroomCount?: number | null;
  bathroomCount?: number | null;
  isFurnished: boolean;
  hasPrivateBathroom: boolean;
  hasWifi: boolean;
  hasParking: boolean;
  hasKitchenAccess: boolean;
  hasLaundry: boolean;
  hasWaterReserve: boolean;
  hasBackupGenerator: boolean;
  occupantsCurrent: number;
  occupantsTotal: number;
  availableFrom: string;
  leaseDurationMonths?: number | null;
  isNegotiable: boolean;
  status: RoommateListingStatus;
  adminNotes?: string | null;
  images: string[];
  videoUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    verificationStatus?: string;
    phoneNumber?: string | null;
    email?: string | null;
    bio?: string | null;
    gender?: string | null;
  };
  preferences?: RoommatePreferences | null;
  _count?: {
    applications?: number;
    savedBy?: number;
  };
  isSaved?: boolean;
}

export interface CompatibilityScore {
  score: number;
  level: "HIGH" | "MODERATE" | "LOW";
  breakdown: {
    budget: number;
    location: number;
    timeline: number;
    occupancy: number;
    lifestyle: number;
  };
  matchReasons: string[];
  mismatchReasons: string[];
}

export interface RoommateApplication {
  id: string;
  listingId: string;
  applicantId: string;
  status: RoommateApplicationStatus;
  introductionMessage: string;
  proposedMonthlyBudget: number;
  proposedMoveInDate: string;
  lifestyleSummary?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  hostNotes?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  listing?: RoommateListing;
  applicant?: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    verificationStatus?: string;
    bio?: string | null;
    gender?: string | null;
    phoneNumber?: string | null;
    email?: string | null;
  };
}

export interface RoommateSearchFiltersQuery {
  page?: number;
  limit?: number;
  listingType?: RoommateListingType;
  city?: string;
  subcity?: string;
  minPrice?: number;
  maxPrice?: number;
  accommodationType?: RoommateAccommodationType;
  gender?: string;
  isFurnished?: boolean;
  hasPrivateBathroom?: boolean;
  hasWifi?: boolean;
  smokingAllowed?: boolean;
  petsAllowed?: boolean;
  availableBefore?: string;
  sortBy?: "newest" | "price_asc" | "price_desc" | "available_from";
}

export interface RoommateSearchResponse {
  listings: RoommateListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

