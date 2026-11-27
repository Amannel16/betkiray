import { api } from "@/lib/api";
import {
  RoommateListing,
  RoommateSearchResponse,
  RoommateSearchFiltersQuery,
  RoommateApplication,
  CompatibilityScore,
} from "../types";

export const roommatesApi = {
  // Listings
  searchListings: async (params?: RoommateSearchFiltersQuery): Promise<RoommateSearchResponse> => {
    return api.get<RoommateSearchResponse>("/roommates", params);
  },

  getListingById: async (id: string): Promise<RoommateListing> => {
    return api.get<RoommateListing>(`/roommates/${id}`);
  },

  createListing: async (payload: any): Promise<RoommateListing> => {
    return api.post<RoommateListing>("/roommates", payload);
  },

  updateListing: async (id: string, payload: any): Promise<RoommateListing> => {
    return api.patch<RoommateListing>(`/roommates/${id}`, payload);
  },

  deleteListing: async (id: string): Promise<void> => {
    return api.delete(`/roommates/${id}`);
  },

  getMyListings: async (): Promise<RoommateListing[]> => {
    return api.get<RoommateListing[]>("/roommates/my/listings");
  },

  // Bookmarks / Saved
  saveListing: async (id: string): Promise<{ saved: boolean }> => {
    return api.post<{ saved: boolean }>(`/roommates/${id}/save`);
  },

  unsaveListing: async (id: string): Promise<{ saved: boolean }> => {
    return api.delete<{ saved: boolean }>(`/roommates/${id}/save`);
  },

  getSavedListings: async (): Promise<RoommateListing[]> => {
    return api.get<RoommateListing[]>("/roommates/my/saved");
  },

  // Compatibility Calculation
  calculateCompatibility: async (
    id: string,
    preferences: Record<string, any>
  ): Promise<CompatibilityScore> => {
    return api.post<CompatibilityScore>(`/roommates/${id}/compatibility`, preferences);
  },

  // Applications
  applyToListing: async (
    listingId: string,
    payload: {
      introductionMessage: string;
      proposedMonthlyBudget: number;
      proposedMoveInDate: string;
      lifestyleSummary?: string;
      contactPhone?: string;
      contactEmail?: string;
    }
  ): Promise<RoommateApplication> => {
    return api.post<RoommateApplication>(`/roommates/${listingId}/apply`, payload);
  },

  getMyApplications: async (): Promise<RoommateApplication[]> => {
    return api.get<RoommateApplication[]>("/roommates/my/applications");
  },

  getApplicationsForListing: async (listingId: string): Promise<RoommateApplication[]> => {
    return api.get<RoommateApplication[]>(`/roommates/${listingId}/applications`);
  },

  updateApplicationStatus: async (
    applicationId: string,
    status: "ACCEPTED" | "REJECTED",
    rejectionReason?: string
  ): Promise<RoommateApplication> => {
    return api.patch<RoommateApplication>(`/roommates/applications/${applicationId}/status`, {
      status,
      rejectionReason,
    });
  },

  withdrawApplication: async (applicationId: string): Promise<void> => {
    return api.delete(`/roommates/applications/${applicationId}`);
  },

  // Reporting
  reportListing: async (
    listingId: string,
    payload: { reason: string; details?: string }
  ): Promise<{ reported: boolean }> => {
    return api.post<{ reported: boolean }>(`/roommates/${listingId}/report`, payload);
  },

  // Admin
  getAdminPending: async (): Promise<RoommateListing[]> => {
    return api.get<RoommateListing[]>("/roommates/admin/pending");
  },

  updateAdminStatus: async (
    id: string,
    status: "APPROVED" | "REJECTED" | "SUSPENDED",
    adminNotes?: string
  ): Promise<RoommateListing> => {
    return api.patch<RoommateListing>(`/roommates/${id}/admin/status`, {
      status,
      adminNotes,
    });
  },
};

