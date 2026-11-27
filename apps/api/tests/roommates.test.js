"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const roommates_service_js_1 = require("../src/modules/roommates/roommates.service.js");
const roommates_application_service_js_1 = require("../src/modules/roommates/roommates.application.service.js");
const roommates_matching_service_js_1 = require("../src/modules/roommates/roommates.matching.service.js");
const roommates_repository_js_1 = require("../src/modules/roommates/roommates.repository.js");
const roommates_types_js_1 = require("../src/modules/roommates/roommates.types.js");
const prisma_js_1 = require("../src/db/prisma.js");
const notificationService_js_1 = require("../src/services/notificationService.js");
(0, node_test_1.describe)("Roommate Module Tests", () => {
    let roommateService;
    let applicationService;
    let matchingService;
    (0, node_test_1.beforeEach)(() => {
        node_test_1.mock.restoreAll();
        roommateService = new roommates_service_js_1.RoommateService();
        applicationService = new roommates_application_service_js_1.RoommateApplicationService();
        matchingService = new roommates_matching_service_js_1.RoommateMatchingService();
    });
    const mockListing = {
        id: "rm-listing-1",
        userId: "user-host-1",
        listingType: roommates_types_js_1.RoommateListingType.OFFERING_SHARED_ROOM,
        title: "Furnished Room in 2BR Bole Apartment",
        description: "Looking for a clean and respectful roommate to share a sunny apartment near Atlas.",
        city: "Addis Ababa",
        area: "Bole",
        neighborhood: "Atlas",
        accommodationType: roommates_types_js_1.RoommateAccommodationType.APARTMENT,
        totalRent: 12000,
        monthlyContribution: 6000,
        depositAmount: 6000,
        utilityExpenses: 800,
        availableSpaces: 1,
        currentOccupants: 1,
        maxOccupants: 2,
        bedrooms: 2,
        bathrooms: 1,
        isFurnished: true,
        amenities: ["WiFi", "Kitchen", "Water Reserve"],
        moveInDate: new Date("2026-12-01"),
        durationOfStay: "6 months",
        profileCategory: roommates_types_js_1.RoommateProfileCategory.EMPLOYEE,
        permissionConfirmed: true,
        images: ["https://example.com/img1.jpg"],
        status: roommates_types_js_1.RoommateListingStatus.APPROVED,
        createdAt: new Date(),
        creator: {
            id: "user-host-1",
            name: "Tigist Haile",
            avatarUrl: null,
            status: "approved",
            phoneVerified: true,
            phone: "+251911002233",
            email: "tigist@example.com",
        },
        preferences: {
            smoking: "no_smoking",
            pets: "no_pets",
            cleanliness: "very_clean",
            sleepSchedule: "early_bird",
            livingEnvironment: "quiet_study",
        },
        _count: { applications: 0 },
    };
    (0, node_test_1.describe)("Listing Creation & Financial Validation", () => {
        (0, node_test_1.it)("should allow ordinary approved users (renters) to publish a roommate listing", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "createListing", async () => mockListing);
            const payload = {
                listingType: roommates_types_js_1.RoommateListingType.OFFERING_SHARED_ROOM,
                title: "Furnished Room in 2BR Bole Apartment",
                description: "Looking for a clean and respectful roommate to share a sunny apartment near Atlas.",
                city: "Addis Ababa",
                area: "Bole",
                accommodationType: roommates_types_js_1.RoommateAccommodationType.APARTMENT,
                totalRent: 12000,
                monthlyContribution: 6000,
                availableSpaces: 1,
                currentOccupants: 1,
                maxOccupants: 2,
                profileCategory: roommates_types_js_1.RoommateProfileCategory.EMPLOYEE,
                permissionConfirmed: true,
            };
            const result = await roommateService.createListing("user-renter-1", payload);
            node_assert_1.default.strictEqual(result.id, "rm-listing-1");
            node_assert_1.default.strictEqual(result.title, payload.title);
            node_assert_1.default.strictEqual(result.permissionConfirmed, true);
        });
        (0, node_test_1.it)("should reject listing if per-person contribution exceeds total monthly rent", async () => {
            const invalidPayload = {
                listingType: roommates_types_js_1.RoommateListingType.OFFERING_SHARED_ROOM,
                title: "Invalid Price Listing",
                description: "This should fail validation due to rent mismatch.",
                city: "Addis Ababa",
                area: "Bole",
                accommodationType: roommates_types_js_1.RoommateAccommodationType.APARTMENT,
                totalRent: 5000,
                monthlyContribution: 8000, // Exceeds total rent!
                availableSpaces: 1,
                currentOccupants: 1,
                maxOccupants: 2,
                profileCategory: roommates_types_js_1.RoommateProfileCategory.STUDENT,
                permissionConfirmed: true,
            };
            await node_assert_1.default.rejects(async () => roommateService.createListing("user-1", invalidPayload), (err) => {
                node_assert_1.default.strictEqual(err.statusCode, 400);
                node_assert_1.default.match(err.message, /Monthly contribution per person cannot exceed total monthly rent/);
                return true;
            });
        });
        (0, node_test_1.it)("should reject listing if current occupants plus available spaces exceed max occupants", async () => {
            const invalidPayload = {
                listingType: roommates_types_js_1.RoommateListingType.OFFERING_SHARED_ROOM,
                title: "Overcrowded Listing",
                description: "This should fail validation due to occupancy overflow.",
                city: "Addis Ababa",
                area: "Bole",
                accommodationType: roommates_types_js_1.RoommateAccommodationType.APARTMENT,
                totalRent: 10000,
                monthlyContribution: 3000,
                availableSpaces: 3,
                currentOccupants: 2,
                maxOccupants: 3, // 2 + 3 = 5 > 3!
                profileCategory: roommates_types_js_1.RoommateProfileCategory.STUDENT,
                permissionConfirmed: true,
            };
            await node_assert_1.default.rejects(async () => roommateService.createListing("user-1", invalidPayload), (err) => {
                node_assert_1.default.strictEqual(err.statusCode, 400);
                node_assert_1.default.match(err.message, /cannot exceed maximum occupants/);
                return true;
            });
        });
    });
    (0, node_test_1.describe)("Ownership & Listing Details", () => {
        (0, node_test_1.it)("should prevent non-owner user from updating another user's listing", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findListingById", async () => mockListing);
            await node_assert_1.default.rejects(async () => roommateService.updateListing("rm-listing-1", "user-stranger", {
                title: "Hacked Title",
            }), (err) => {
                node_assert_1.default.strictEqual(err.statusCode, 403);
                return true;
            });
        });
        (0, node_test_1.it)("should HIDE direct host phone and email for unauthenticated visitors", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findListingById", async () => mockListing);
            const details = await roommateService.getListingDetails("rm-listing-1", undefined);
            node_assert_1.default.strictEqual(details.creator.phone, null);
            node_assert_1.default.strictEqual(details.creator.email, null);
        });
        (0, node_test_1.it)("should REVEAL host phone and email to authenticated users", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findListingById", async () => mockListing);
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "isListingSaved", async () => false);
            const details = await roommateService.getListingDetails("rm-listing-1", "user-seeker-2");
            node_assert_1.default.strictEqual(details.creator.phone, "+251911002233");
            node_assert_1.default.strictEqual(details.creator.email, "tigist@example.com");
            node_assert_1.default.strictEqual(details.totalRent, 12000);
            node_assert_1.default.strictEqual(details.monthlyContribution, 6000);
        });
    });
    (0, node_test_1.describe)("Transparent Matching Engine", () => {
        (0, node_test_1.it)("should calculate HIGH compatibility when budget, location, and lifestyle align", () => {
            const userCriteria = {
                targetBudget: 6000,
                city: "Addis Ababa",
                area: "Bole",
                accommodationType: roommates_types_js_1.RoommateAccommodationType.APARTMENT,
                moveInDate: "2026-12-05",
                smoking: "no_smoking",
                pets: "no_pets",
                cleanliness: "very_clean",
                livingEnvironment: "quiet_study",
            };
            const match = matchingService.calculateCompatibility(userCriteria, mockListing);
            node_assert_1.default.ok(match.score >= 80, `Expected score >= 80, got ${match.score}`);
            node_assert_1.default.strictEqual(match.level, "HIGH");
            node_assert_1.default.ok(match.reasons.length >= 3);
            node_assert_1.default.ok(match.reasons.some((r) => r.includes("Bole")));
            node_assert_1.default.ok(match.reasons.some((r) => r.includes("budget")));
        });
        (0, node_test_1.it)("should explain specific match reasons and lower score when criteria diverge", () => {
            const userCriteria = {
                targetBudget: 3000, // Far below 6000 ETB
                city: "Hawassa", // Different city
                area: "Piazza",
                smoking: "smoking_allowed", // Conflict with no_smoking
            };
            const match = matchingService.calculateCompatibility(userCriteria, mockListing);
            node_assert_1.default.ok(match.score < 50, `Expected score < 50, got ${match.score}`);
            node_assert_1.default.strictEqual(match.level, "LOW");
        });
    });
    (0, node_test_1.describe)("Roommate Application Workflow", () => {
        (0, node_test_1.it)("should prevent host from applying to their own listing", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findListingById", async () => mockListing);
            await node_assert_1.default.rejects(async () => applicationService.apply("rm-listing-1", "user-host-1", {
                introduction: "I want to apply to my own room.",
            }), (err) => {
                node_assert_1.default.strictEqual(err.statusCode, 400);
                node_assert_1.default.match(err.message, /cannot apply to your own/);
                return true;
            });
        });
        (0, node_test_1.it)("should prevent duplicate active applications from the same user", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findListingById", async () => mockListing);
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findApplication", async () => ({
                id: "app-existing",
                status: roommates_types_js_1.RoommateApplicationStatus.PENDING,
            }));
            await node_assert_1.default.rejects(async () => applicationService.apply("rm-listing-1", "user-applicant-1", {
                introduction: "Applying a second time.",
            }), (err) => {
                node_assert_1.default.strictEqual(err.statusCode, 409);
                node_assert_1.default.match(err.message, /already submitted an active application/);
                return true;
            });
        });
        (0, node_test_1.it)("should allow applicant to submit introduction and proposed budget", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findListingById", async () => mockListing);
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findApplication", async () => null);
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "createApplication", async () => ({
                id: "app-100",
                listingId: "rm-listing-1",
                applicantId: "user-applicant-1",
                status: roommates_types_js_1.RoommateApplicationStatus.PENDING,
                applicant: { name: "Dawit Kebede" },
            }));
            node_test_1.mock.method(notificationService_js_1.notificationService, "notifyUser", async () => ({}));
            const app = await applicationService.apply("rm-listing-1", "user-applicant-1", {
                introduction: "Hello! I am a software engineer working near Atlas, quiet and friendly.",
                proposedContribution: 6000,
                intendedMoveInDate: "2026-12-01",
                viewingRequested: true,
            });
            node_assert_1.default.strictEqual(app.id, "app-100");
            node_assert_1.default.strictEqual(app.status, roommates_types_js_1.RoommateApplicationStatus.PENDING);
        });
        (0, node_test_1.it)("should safely accept an application and enforce occupancy limits transactionally", async () => {
            const mockPendingApp = {
                id: "app-100",
                listingId: "rm-listing-1",
                applicantId: "user-applicant-1",
                status: roommates_types_js_1.RoommateApplicationStatus.PENDING,
                listing: {
                    id: "rm-listing-1",
                    userId: "user-host-1",
                    title: "Furnished Room in 2BR Bole Apartment",
                    availableSpaces: 1,
                    currentOccupants: 1,
                    maxOccupants: 2,
                    status: roommates_types_js_1.RoommateListingStatus.APPROVED,
                },
            };
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findApplicationById", async () => mockPendingApp);
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "acceptApplicationTransactional", async () => ({
                ...mockPendingApp,
                status: roommates_types_js_1.RoommateApplicationStatus.ACCEPTED,
                listing: {
                    ...mockPendingApp.listing,
                    availableSpaces: 0,
                    status: roommates_types_js_1.RoommateListingStatus.CLOSED,
                },
            }));
            node_test_1.mock.method(notificationService_js_1.notificationService, "notifyUser", async () => ({}));
            const accepted = await applicationService.acceptApplication("app-100", "user-host-1");
            node_assert_1.default.strictEqual(accepted.status, roommates_types_js_1.RoommateApplicationStatus.ACCEPTED);
            node_assert_1.default.strictEqual(accepted.listing.availableSpaces, 0);
            node_assert_1.default.strictEqual(accepted.listing.status, roommates_types_js_1.RoommateListingStatus.CLOSED);
        });
        (0, node_test_1.it)("should forbid non-host from accepting an application", async () => {
            const mockPendingApp = {
                id: "app-100",
                listingId: "rm-listing-1",
                applicantId: "user-applicant-1",
                status: roommates_types_js_1.RoommateApplicationStatus.PENDING,
                listing: {
                    id: "rm-listing-1",
                    userId: "user-host-1",
                },
            };
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findApplicationById", async () => mockPendingApp);
            await node_assert_1.default.rejects(async () => applicationService.acceptApplication("app-100", "user-impostor"), (err) => {
                node_assert_1.default.strictEqual(err.statusCode, 403);
                return true;
            });
        });
    });
    (0, node_test_1.describe)("Admin Moderation", () => {
        (0, node_test_1.it)("should approve roommate listing, log audit action, and notify user", async () => {
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "findListingById", async () => mockListing);
            node_test_1.mock.method(roommates_repository_js_1.roommateRepository, "updateListingStatus", async () => ({
                ...mockListing,
                status: roommates_types_js_1.RoommateListingStatus.APPROVED,
            }));
            prisma_js_1.prisma.auditLog = {
                create: async () => ({}),
            };
            node_test_1.mock.method(notificationService_js_1.notificationService, "notifyUser", async () => ({}));
            const updated = await roommateService.adminUpdateListingStatus("rm-listing-1", roommates_types_js_1.RoommateListingStatus.APPROVED, "admin-id-1");
            node_assert_1.default.strictEqual(updated.status, roommates_types_js_1.RoommateListingStatus.APPROVED);
        });
    });
});
