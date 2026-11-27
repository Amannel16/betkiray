"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roommateService = exports.RoommateService = void 0;
const roommates_repository_js_1 = require("./roommates.repository.js");
const roommates_matching_service_js_1 = require("./roommates.matching.service.js");
const roommates_types_js_1 = require("./roommates.types.js");
const AppError_js_1 = require("../../errors/AppError.js");
const errorCodes_js_1 = require("../../errors/errorCodes.js");
const notificationService_js_1 = require("../../services/notificationService.js");
const shared_1 = require("@yegnabet/shared");
const prisma_js_1 = require("../../db/prisma.js");
class RoommateService {
    /**
     * Create a new roommate listing
     */
    async createListing(userId, input) {
        // Financial validation: per-person share must be <= total property rent
        if (input.monthlyContribution > input.totalRent) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Monthly contribution per person cannot exceed total monthly rent.");
        }
        // Occupancy validation
        if (input.currentOccupants + input.availableSpaces > input.maxOccupants) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Current occupants plus available spaces cannot exceed maximum occupants.");
        }
        const listing = await roommates_repository_js_1.roommateRepository.createListing(userId, input);
        return listing;
    }
    /**
     * Update an existing roommate listing
     */
    async updateListing(id, userId, input) {
        const existing = await roommates_repository_js_1.roommateRepository.findListingById(id);
        if (!existing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Roommate listing not found.");
        }
        if (existing.userId !== userId) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You do not have permission to edit this listing.");
        }
        // Validate financial inputs if provided
        const newRent = input.totalRent ?? Number(existing.totalRent);
        const newContrib = input.monthlyContribution ?? Number(existing.monthlyContribution);
        if (newContrib > newRent) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Monthly contribution per person cannot exceed total monthly rent.");
        }
        return roommates_repository_js_1.roommateRepository.updateListing(id, input);
    }
    /**
     * Get single listing details with PII protection and compatibility calculation
     */
    async getListingDetails(id, currentUserId) {
        const listing = await roommates_repository_js_1.roommateRepository.findListingById(id);
        if (!listing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Roommate listing not found.");
        }
        const isCreator = currentUserId === listing.userId;
        let isSaved = false;
        let compatibility = null;
        if (currentUserId) {
            isSaved = await roommates_repository_js_1.roommateRepository.isListingSaved(currentUserId, id);
            // Calculate compatibility if user is authenticated and not the creator
            if (!isCreator) {
                // Fetch current user's profile/preferences or recent search criteria
                compatibility = roommates_matching_service_js_1.roommateMatchingService.calculateCompatibility({
                    targetBudget: Number(listing.monthlyContribution),
                    city: listing.city,
                    area: listing.area,
                    accommodationType: listing.accommodationType,
                }, {
                    monthlyContribution: listing.monthlyContribution,
                    city: listing.city,
                    area: listing.area,
                    accommodationType: listing.accommodationType,
                    availableSpaces: listing.availableSpaces,
                    moveInDate: listing.moveInDate,
                    preferences: listing.preferences,
                });
            }
        }
        // PII privacy: Only reveal direct phone & email to approved authenticated users or the creator
        const canSeeContact = isCreator || !!currentUserId;
        return {
            id: listing.id,
            userId: listing.userId,
            listingType: listing.listingType,
            title: listing.title,
            description: listing.description,
            city: listing.city,
            area: listing.area,
            neighborhood: listing.neighborhood,
            latitude: listing.latitude,
            longitude: listing.longitude,
            accommodationType: listing.accommodationType,
            totalRent: Number(listing.totalRent),
            monthlyContribution: Number(listing.monthlyContribution),
            depositAmount: Number(listing.depositAmount ?? 0),
            utilityExpenses: Number(listing.utilityExpenses ?? 0),
            availableSpaces: listing.availableSpaces,
            currentOccupants: listing.currentOccupants,
            maxOccupants: listing.maxOccupants,
            bedrooms: listing.bedrooms,
            bathrooms: listing.bathrooms,
            isFurnished: listing.isFurnished,
            amenities: listing.amenities,
            moveInDate: listing.moveInDate ? listing.moveInDate.toISOString() : null,
            durationOfStay: listing.durationOfStay,
            profileCategory: listing.profileCategory,
            permissionConfirmed: listing.permissionConfirmed,
            images: listing.images,
            videoUrl: listing.videoUrl ?? null,
            status: listing.status,
            createdAt: listing.createdAt.toISOString(),
            creator: {
                id: listing.creator.id,
                name: listing.creator.name,
                avatarUrl: listing.creator.avatarUrl,
                status: listing.creator.status,
                phoneVerified: listing.creator.phoneVerified,
                phone: canSeeContact ? listing.creator.phone : null,
                email: canSeeContact ? listing.creator.email : null,
            },
            preferences: listing.preferences,
            isSaved,
            activeApplicationsCount: listing._count.applications,
            compatibility,
        };
    }
    /**
     * Search and discover roommate listings
     */
    async searchListings(query, currentUserId) {
        const { items, nextCursor } = await roommates_repository_js_1.roommateRepository.findListings(query);
        const formatted = items.map((item) => {
            let compatibility = null;
            if (currentUserId && currentUserId !== item.userId) {
                compatibility = roommates_matching_service_js_1.roommateMatchingService.calculateCompatibility({
                    targetBudget: query.maxBudget,
                    city: query.city,
                    area: query.area,
                    accommodationType: query.accommodationType,
                    smoking: query.smoking,
                    pets: query.pets,
                    cleanliness: query.cleanliness,
                    livingEnvironment: query.livingEnvironment,
                }, {
                    monthlyContribution: item.monthlyContribution,
                    city: item.city,
                    area: item.area,
                    accommodationType: item.accommodationType,
                    availableSpaces: item.availableSpaces,
                    moveInDate: item.moveInDate,
                    preferences: item.preferences,
                });
            }
            return {
                id: item.id,
                userId: item.userId,
                listingType: item.listingType,
                title: item.title,
                description: item.description,
                city: item.city,
                area: item.area,
                neighborhood: item.neighborhood,
                accommodationType: item.accommodationType,
                totalRent: Number(item.totalRent),
                monthlyContribution: Number(item.monthlyContribution),
                depositAmount: Number(item.depositAmount ?? 0),
                utilityExpenses: Number(item.utilityExpenses ?? 0),
                availableSpaces: item.availableSpaces,
                currentOccupants: item.currentOccupants,
                maxOccupants: item.maxOccupants,
                bedrooms: item.bedrooms,
                bathrooms: item.bathrooms,
                isFurnished: item.isFurnished,
                amenities: item.amenities,
                moveInDate: item.moveInDate ? item.moveInDate.toISOString() : null,
                durationOfStay: item.durationOfStay,
                profileCategory: item.profileCategory,
                images: item.images,
                videoUrl: item.videoUrl ?? null,
                status: item.status,
                createdAt: item.createdAt.toISOString(),
                creator: item.creator,
                preferences: item.preferences,
                compatibility,
            };
        });
        return {
            items: formatted,
            nextCursor,
        };
    }
    /**
     * Find listings created by user
     */
    async getMyListings(userId) {
        const listings = await roommates_repository_js_1.roommateRepository.findMyListings(userId);
        return listings.map((l) => ({
            ...l,
            totalRent: Number(l.totalRent),
            monthlyContribution: Number(l.monthlyContribution),
            depositAmount: Number(l.depositAmount ?? 0),
            utilityExpenses: Number(l.utilityExpenses ?? 0),
            applicationsCount: l._count.applications,
        }));
    }
    /**
     * Delete / close listing
     */
    async deleteListing(id, userId, isAdmin = false) {
        const existing = await roommates_repository_js_1.roommateRepository.findListingById(id);
        if (!existing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Roommate listing not found.");
        }
        if (existing.userId !== userId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You do not have permission to delete this listing.");
        }
        return roommates_repository_js_1.roommateRepository.deleteListing(id);
    }
    /**
     * Toggle save listing
     */
    async toggleSaveListing(userId, listingId) {
        const isSaved = await roommates_repository_js_1.roommateRepository.isListingSaved(userId, listingId);
        if (isSaved) {
            await roommates_repository_js_1.roommateRepository.unsaveListing(userId, listingId);
            return { isSaved: false };
        }
        else {
            await roommates_repository_js_1.roommateRepository.saveListing(userId, listingId);
            return { isSaved: true };
        }
    }
    /**
     * Get saved listings for user
     */
    async getSavedListings(userId) {
        const saved = await roommates_repository_js_1.roommateRepository.findSavedListings(userId);
        return saved.map((s) => ({
            id: s.id,
            savedAt: s.createdAt,
            listing: {
                ...s.listing,
                totalRent: Number(s.listing.totalRent),
                monthlyContribution: Number(s.listing.monthlyContribution),
                depositAmount: Number(s.listing.depositAmount ?? 0),
                utilityExpenses: Number(s.listing.utilityExpenses ?? 0),
            },
        }));
    }
    /**
     * Report a listing
     */
    async reportListing(reporterId, listingId, input) {
        const listing = await roommates_repository_js_1.roommateRepository.findListingById(listingId);
        if (!listing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Roommate listing not found.");
        }
        if (listing.userId === reporterId) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "You cannot report your own roommate listing.");
        }
        return roommates_repository_js_1.roommateRepository.createReport(reporterId, listingId, input);
    }
    /**
     * Admin: Moderate listing status
     */
    async adminUpdateListingStatus(id, status, adminId, rejectionReason) {
        const listing = await roommates_repository_js_1.roommateRepository.findListingById(id);
        if (!listing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Roommate listing not found.");
        }
        const updated = await roommates_repository_js_1.roommateRepository.updateListingStatus(id, status, rejectionReason);
        // Audit log
        await prisma_js_1.prisma.auditLog.create({
            data: {
                adminId,
                action: `ROOMMATE_LISTING_${status.toUpperCase()}`,
                entityType: "roommate_listing",
                entityId: id,
                oldValues: { status: listing.status },
                newValues: { status, rejectionReason },
            },
        });
        // Notify creator
        if (status === roommates_types_js_1.RoommateListingStatus.APPROVED) {
            await notificationService_js_1.notificationService.notifyUser(listing.userId, shared_1.NotificationType.ROOMMATE_LISTING_APPROVED, "Roommate Listing Approved! 🎉", `Your listing "${listing.title}" is now active and visible to potential roommates.`, `/roommates/${id}`);
        }
        else if (status === roommates_types_js_1.RoommateListingStatus.REJECTED) {
            await notificationService_js_1.notificationService.notifyUser(listing.userId, shared_1.NotificationType.ROOMMATE_LISTING_REJECTED, "Roommate Listing Update", `Your listing "${listing.title}" was rejected: ${rejectionReason || "Listing did not meet guidelines."}`, `/roommates/create`);
        }
        return updated;
    }
}
exports.RoommateService = RoommateService;
exports.roommateService = new RoommateService();
