"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roommateController = exports.RoommateController = void 0;
const roommates_service_js_1 = require("./roommates.service.js");
const roommates_application_service_js_1 = require("./roommates.application.service.js");
const roommates_repository_js_1 = require("./roommates.repository.js");
const shared_1 = require("@yegnabet/shared");
class RoommateController {
    // --- Public / Authenticated Discovery ---
    async searchListings(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.searchListings(req.query, req.user?.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async getListingDetails(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.getListingDetails(req.params.id, req.user?.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    // --- Authenticated Listing Management ---
    async createListing(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.createListing(req.user.id, req.body);
            res.status(201).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async updateListing(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.updateListing(req.params.id, req.user.id, req.body);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async deleteListing(req, res, next) {
        try {
            const isAdmin = req.user?.roles?.includes(shared_1.AppRole.ADMIN) ?? false;
            await roommates_service_js_1.roommateService.deleteListing(req.params.id, req.user.id, isAdmin);
            res.status(200).json({ message: "Listing deleted successfully." });
        }
        catch (err) {
            next(err);
        }
    }
    async getMyListings(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.getMyListings(req.user.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    // --- Saved Listings ---
    async toggleSaveListing(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.toggleSaveListing(req.user.id, req.params.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async getSavedListings(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.getSavedListings(req.user.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    // --- Reporting ---
    async reportListing(req, res, next) {
        try {
            const result = await roommates_service_js_1.roommateService.reportListing(req.user.id, req.params.id, req.body);
            res.status(201).json({ message: "Report submitted successfully.", reportId: result.id });
        }
        catch (err) {
            next(err);
        }
    }
    // --- Application Workflows ---
    async apply(req, res, next) {
        try {
            const result = await roommates_application_service_js_1.roommateApplicationService.apply(req.params.id, req.user.id, req.body);
            res.status(201).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async acceptApplication(req, res, next) {
        try {
            const result = await roommates_application_service_js_1.roommateApplicationService.acceptApplication(req.params.id, req.user.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async rejectApplication(req, res, next) {
        try {
            const result = await roommates_application_service_js_1.roommateApplicationService.rejectApplication(req.params.id, req.user.id, req.body.hostNotes);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async withdrawApplication(req, res, next) {
        try {
            const result = await roommates_application_service_js_1.roommateApplicationService.withdrawApplication(req.params.id, req.user.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async getReceivedApplications(req, res, next) {
        try {
            const result = await roommates_application_service_js_1.roommateApplicationService.getReceivedApplications(req.user.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async getMyApplications(req, res, next) {
        try {
            const result = await roommates_application_service_js_1.roommateApplicationService.getMyApplications(req.user.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async getListingApplications(req, res, next) {
        try {
            const result = await roommates_application_service_js_1.roommateApplicationService.getListingApplications(req.params.id, req.user.id);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    // --- Admin Moderation ---
    async adminGetListings(req, res, next) {
        try {
            const status = req.query.status;
            const result = await roommates_repository_js_1.roommateRepository.findAllListingsAdmin(status);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async adminUpdateListingStatus(req, res, next) {
        try {
            const { status, rejectionReason } = req.body;
            const result = await roommates_service_js_1.roommateService.adminUpdateListingStatus(req.params.id, status, req.user.id, rejectionReason);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async adminGetReports(req, res, next) {
        try {
            const status = req.query.status;
            const result = await roommates_repository_js_1.roommateRepository.findReports(status);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
    async adminUpdateReport(req, res, next) {
        try {
            const { status, adminNotes } = req.body;
            const result = await roommates_repository_js_1.roommateRepository.updateReportStatus(req.params.id, status, adminNotes);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    }
}
exports.RoommateController = RoommateController;
exports.roommateController = new RoommateController();
