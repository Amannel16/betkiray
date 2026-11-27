"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roommateApplicationService = exports.RoommateApplicationService = void 0;
const roommates_repository_js_1 = require("./roommates.repository.js");
const roommates_types_js_1 = require("./roommates.types.js");
const AppError_js_1 = require("../../errors/AppError.js");
const errorCodes_js_1 = require("../../errors/errorCodes.js");
const notificationService_js_1 = require("../../services/notificationService.js");
const shared_1 = require("@yegnabet/shared");
class RoommateApplicationService {
    /**
     * Submit an application to a roommate listing
     */
    async apply(listingId, applicantId, input) {
        const listing = await roommates_repository_js_1.roommateRepository.findListingById(listingId);
        if (!listing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Roommate listing not found.");
        }
        // Host cannot apply to their own listing
        if (listing.userId === applicantId) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "You cannot apply to your own roommate listing.");
        }
        // Listing must be approved
        if (listing.status !== roommates_types_js_1.RoommateListingStatus.APPROVED) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_APPROVED, "Cannot apply: This listing is not currently active.");
        }
        // Must have available spaces
        if (listing.availableSpaces <= 0) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "This accommodation is currently full with no available spaces.");
        }
        // Check for existing active application (duplicate prevention)
        const existing = await roommates_repository_js_1.roommateRepository.findApplication(listingId, applicantId);
        if (existing) {
            if (existing.status === roommates_types_js_1.RoommateApplicationStatus.PENDING ||
                existing.status === roommates_types_js_1.RoommateApplicationStatus.ACCEPTED) {
                throw AppError_js_1.AppError.conflict(errorCodes_js_1.ErrorCodes.CONFLICT_ALREADY_EXISTS, "You have already submitted an active application for this roommate listing.");
            }
        }
        const application = await roommates_repository_js_1.roommateRepository.createApplication(listingId, applicantId, input);
        // Notify the host
        await notificationService_js_1.notificationService.notifyUser(listing.userId, shared_1.NotificationType.ROOMMATE_APPLICATION_RECEIVED, "New Roommate Application! 🤝", `${application.applicant.name} has applied to share your listing "${listing.title}".`, `/roommates/dashboard?tab=received`);
        return application;
    }
    /**
     * Accept an applicant into the accommodation
     */
    async acceptApplication(applicationId, hostUserId) {
        const application = await roommates_repository_js_1.roommateRepository.findApplicationById(applicationId);
        if (!application) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Application not found.");
        }
        if (application.listing.userId !== hostUserId) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You do not have permission to accept applications for this listing.");
        }
        const accepted = await roommates_repository_js_1.roommateRepository.acceptApplicationTransactional(applicationId, hostUserId);
        // Notify the accepted applicant
        await notificationService_js_1.notificationService.notifyUser(application.applicantId, shared_1.NotificationType.ROOMMATE_APPLICATION_ACCEPTED, "Roommate Application Accepted! 🥳", `Great news! You have been accepted for "${application.listing.title}". Connect with your new roommate to plan move-in!`, `/roommates/dashboard?tab=my-applications`);
        return accepted;
    }
    /**
     * Reject an application
     */
    async rejectApplication(applicationId, hostUserId, hostNotes) {
        const application = await roommates_repository_js_1.roommateRepository.findApplicationById(applicationId);
        if (!application) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Application not found.");
        }
        if (application.listing.userId !== hostUserId) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You do not have permission to reject applications for this listing.");
        }
        const rejected = await roommates_repository_js_1.roommateRepository.rejectApplication(applicationId, hostNotes);
        // Notify applicant
        await notificationService_js_1.notificationService.notifyUser(application.applicantId, shared_1.NotificationType.ROOMMATE_APPLICATION_REJECTED, "Roommate Application Update", `Your application for "${application.listing.title}" was not accepted. Keep exploring other listings!`, `/roommates`);
        return rejected;
    }
    /**
     * Withdraw an application by applicant
     */
    async withdrawApplication(applicationId, applicantId) {
        const application = await roommates_repository_js_1.roommateRepository.findApplicationById(applicationId);
        if (!application) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Application not found.");
        }
        if (application.applicantId !== applicantId) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You do not have permission to withdraw this application.");
        }
        return roommates_repository_js_1.roommateRepository.withdrawApplication(applicationId);
    }
    /**
     * Get applications received by host
     */
    async getReceivedApplications(hostUserId) {
        const apps = await roommates_repository_js_1.roommateRepository.findReceivedApplications(hostUserId);
        return apps.map((a) => ({
            ...a,
            proposedContribution: a.proposedContribution ? Number(a.proposedContribution) : null,
            listing: {
                ...a.listing,
                monthlyContribution: Number(a.listing.monthlyContribution),
            },
        }));
    }
    /**
     * Get applications submitted by applicant
     */
    async getMyApplications(applicantUserId) {
        const apps = await roommates_repository_js_1.roommateRepository.findMyApplications(applicantUserId);
        return apps.map((a) => ({
            ...a,
            proposedContribution: a.proposedContribution ? Number(a.proposedContribution) : null,
            listing: {
                ...a.listing,
                totalRent: Number(a.listing.totalRent),
                monthlyContribution: Number(a.listing.monthlyContribution),
                depositAmount: Number(a.listing.depositAmount ?? 0),
                utilityExpenses: Number(a.listing.utilityExpenses ?? 0),
            },
        }));
    }
    /**
     * Get applications for a specific listing
     */
    async getListingApplications(listingId, hostUserId) {
        const listing = await roommates_repository_js_1.roommateRepository.findListingById(listingId);
        if (!listing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Roommate listing not found.");
        }
        if (listing.userId !== hostUserId) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You do not have permission to view applications for this listing.");
        }
        const apps = await roommates_repository_js_1.roommateRepository.findListingApplications(listingId);
        return apps.map((a) => ({
            ...a,
            proposedContribution: a.proposedContribution ? Number(a.proposedContribution) : null,
        }));
    }
}
exports.RoommateApplicationService = RoommateApplicationService;
exports.roommateApplicationService = new RoommateApplicationService();
