export enum AppRole {
  ADMIN = "admin",
  OWNER = "owner",
  RENTER = "renter",
}

export enum ApprovalStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

export enum NotificationType {
  LISTING_APPROVED = "listing_approved",
  LISTING_REJECTED = "listing_rejected",
  REFERRAL_SUCCESS = "referral_success",
  REWARD_EARNED = "reward_earned",
  WELCOME = "welcome",
  NEW_MESSAGE = "new_message",
  PRICE_DROP = "price_drop",
  SAVED_SEARCH_MATCH = "saved_search_match",
  BOOST_EXPIRING = "boost_expiring",
  VIEWING_REQUEST = "viewing_request",
  VIEWING_STATUS = "viewing_status",
  ROOMMATE_APPLICATION_RECEIVED = "roommate_application_received",
  ROOMMATE_APPLICATION_ACCEPTED = "roommate_application_accepted",
  ROOMMATE_APPLICATION_REJECTED = "roommate_application_rejected",
  ROOMMATE_LISTING_APPROVED = "roommate_listing_approved",
  ROOMMATE_LISTING_REJECTED = "roommate_listing_rejected",
}

export enum RewardType {
  BOOST_CREDIT_DAYS = "boost_credit_days",
  TOP_CONTRIBUTOR_BADGE = "top_contributor_badge",
}

export enum ViewingStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
  RESCHEDULED = "rescheduled",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export enum ReportStatus {
  PENDING = "pending",
  REVIEWED = "reviewed",
  DISMISSED = "dismissed",
  ACTIONED = "actioned",
}

export enum ReportReason {
  SCAM = "Scam or fraud",
  UNAVAILABLE = "Listing is no longer available",
  MISLEADING = "Wrong or misleading information",
  INAPPROPRIATE = "Inappropriate photos or content",
  DUPLICATE = "Duplicate listing",
  OTHER = "Other",
}

export enum RoommateListingType {
  OFFERING_SHARED_ROOM = "offering_shared_room",
  SEEKING_ROOMMATE = "seeking_roommate",
}

export enum RoommateAccommodationType {
  APARTMENT = "apartment",
  CONDO = "condo",
  HOUSE = "house",
  STUDIO = "studio",
  SHARED_ROOM = "shared_room",
  OTHER = "other",
}

export enum RoommateProfileCategory {
  STUDENT = "student",
  EMPLOYEE = "employee",
  BUSINESS_OWNER = "business_owner",
  FREELANCER = "freelancer",
  OTHER = "other",
}

export enum RoommateListingStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  SUSPENDED = "suspended",
  FILLED = "filled",
  CLOSED = "closed",
}

export enum RoommateApplicationStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
  WITHDRAWN = "withdrawn",
}
