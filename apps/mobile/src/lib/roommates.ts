import { api } from "./api";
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
  preferredGender?: string | null;
  smokingAllowed: boolean;
  petsAllowed: boolean;
  drinkingAllowed: boolean;
  cleanlinessLevel?: string | null;
  sleepSchedule?: string | null;
  guestPolicy?: string | null;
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
  totalMonthlyRent: number;
  monthlyContribution: number;
  utilitiesIncluded: boolean;
  estimatedUtilities?: number | null;
  securityDeposit?: number | null;
  splitRule: string;
  accommodationType: RoommateAccommodationType;
  occupantsCurrent: number;
  occupantsTotal: number;
  availableFrom: string;
  status: RoommateListingStatus;
  images: string[];
  videoUrl?: string | null;
  hasPrivateBathroom: boolean;
  hasWifi: boolean;
  isFurnished: boolean;
  user?: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    verificationStatus?: string;
    phoneNumber?: string | null;
    email?: string | null;
  };
  preferences?: RoommatePreferences | null;
}

export const roommatesMobileApi = {
  searchListings: async (params?: Record<string, any>): Promise<{ listings: RoommateListing[]; total: number }> => {
    const res = await api.get<any>("/roommates", params);
    const body: any = res.data || res;
    return {
      listings: Array.isArray(body.listings) ? body.listings : [],
      total: typeof body.total === "number" ? body.total : 0,
    };
  },

  getListingById: async (id: string): Promise<RoommateListing | null> => {
    const res = await api.get<any>(`/roommates/${id}`);
    const data = res.data || res;
    return data && (data as any).id ? (data as RoommateListing) : null;
  },

  createListing: async (payload: any): Promise<RoommateListing> => {
    const res = await api.post<any>("/roommates", payload);
    return (res.data || res) as RoommateListing;
  },

  applyToListing: async (
    id: string,
    payload: {
      introductionMessage: string;
      proposedMonthlyBudget: number;
      proposedMoveInDate: string;
      contactPhone?: string;
    }
  ) => {
    return api.post(`/roommates/${id}/apply`, payload);
  },

  getMyListings: async (): Promise<RoommateListing[]> => {
    const res = await api.get<any>("/roommates/my/listings");
    const data = res.data || res;
    return Array.isArray(data) ? data : [];
  },

  getMyApplications: async (): Promise<any[]> => {
    const res = await api.get<any>("/roommates/my/applications");
    const data = res.data || res;
    return Array.isArray(data) ? data : [];
  },

  saveListing: async (id: string) => {
    return api.post(`/roommates/${id}/save`);
  },

  unsaveListing: async (id: string) => {
    return api.delete(`/roommates/${id}/save`);
  },
};
