"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const roommates_controller_js_1 = require("./roommates.controller.js");
const auth_js_1 = require("../../middleware/auth.js");
const validate_js_1 = require("../../middleware/validate.js");
const roommates_schema_js_1 = require("./roommates.schema.js");
const shared_1 = require("@yegnabet/shared");
const router = (0, express_1.Router)();
// ==========================================
// 1. Public & Semi-Public Discovery Endpoints
// ==========================================
// Discover / Search roommate listings
router.get("/listings", auth_js_1.optionalAuth, (0, validate_js_1.validate)({ query: roommates_schema_js_1.roommateSearchQuerySchema }), (req, res, next) => roommates_controller_js_1.roommateController.searchListings(req, res, next));
// Get single listing details
router.get("/listings/:id", auth_js_1.optionalAuth, (req, res, next) => roommates_controller_js_1.roommateController.getListingDetails(req, res, next));
// ==========================================
// 2. Authenticated User Endpoints
// ==========================================
// Create a new roommate listing (Any approved user or owner)
router.post("/listings", auth_js_1.authenticate, auth_js_1.requireApproved, (0, validate_js_1.validate)({ body: roommates_schema_js_1.createRoommateListingSchema }), (req, res, next) => roommates_controller_js_1.roommateController.createListing(req, res, next));
// Update listing (Creator only)
router.patch("/listings/:id", auth_js_1.authenticate, auth_js_1.requireApproved, (0, validate_js_1.validate)({ body: roommates_schema_js_1.updateRoommateListingSchema }), (req, res, next) => roommates_controller_js_1.roommateController.updateListing(req, res, next));
// Delete / close listing (Creator or Admin)
router.delete("/listings/:id", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.deleteListing(req, res, next));
// User's own created roommate listings
router.get("/my-listings", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.getMyListings(req, res, next));
// Saved listings
router.post("/listings/:id/save", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.toggleSaveListing(req, res, next));
router.get("/saved", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.getSavedListings(req, res, next));
// Report a roommate listing
router.post("/listings/:id/report", auth_js_1.authenticate, (0, validate_js_1.validate)({ body: roommates_schema_js_1.createRoommateReportSchema }), (req, res, next) => roommates_controller_js_1.roommateController.reportListing(req, res, next));
// ==========================================
// 3. Application & Request Endpoints
// ==========================================
// Submit an application for a roommate listing
router.post("/listings/:id/applications", auth_js_1.authenticate, auth_js_1.requireApproved, (0, validate_js_1.validate)({ body: roommates_schema_js_1.createRoommateApplicationSchema }), (req, res, next) => roommates_controller_js_1.roommateController.apply(req, res, next));
// View applications for a specific listing (Host only)
router.get("/listings/:id/applications", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.getListingApplications(req, res, next));
// Applications received across all user's listings (Host view)
router.get("/received-applications", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.getReceivedApplications(req, res, next));
// Applications submitted by current user (Applicant view)
router.get("/my-applications", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.getMyApplications(req, res, next));
// Accept application (Host only)
router.patch("/applications/:id/accept", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.acceptApplication(req, res, next));
// Reject application (Host only)
router.patch("/applications/:id/reject", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.rejectApplication(req, res, next));
// Withdraw application (Applicant only)
router.patch("/applications/:id/withdraw", auth_js_1.authenticate, (req, res, next) => roommates_controller_js_1.roommateController.withdrawApplication(req, res, next));
// ==========================================
// 4. Admin Moderation Endpoints
// ==========================================
// View all listings for moderation
router.get("/admin/listings", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.ADMIN), (req, res, next) => roommates_controller_js_1.roommateController.adminGetListings(req, res, next));
// Approve / Reject / Suspend listing
router.patch("/admin/listings/:id/status", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.ADMIN), (req, res, next) => roommates_controller_js_1.roommateController.adminUpdateListingStatus(req, res, next));
// View reports
router.get("/admin/reports", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.ADMIN), (req, res, next) => roommates_controller_js_1.roommateController.adminGetReports(req, res, next));
// Update report status
router.patch("/admin/reports/:id", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.ADMIN), (req, res, next) => roommates_controller_js_1.roommateController.adminUpdateReport(req, res, next));
exports.default = router;
