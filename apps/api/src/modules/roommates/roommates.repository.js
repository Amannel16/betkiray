"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roommateRepository = exports.RoommateRepository = void 0;
const prisma_js_1 = require("../../db/prisma.js");
const roommates_types_js_1 = require("./roommates.types.js");
const client_1 = require("@prisma/client");
class RoommateRepository {
    /**
     * Create a new roommate listing with optional preferences
     */
    async createListing(userId, input) {
        const { preferences, ...listingData } = input;
        return prisma_js_1.prisma.roommateListing.create({
            data: {
                userId,
                listingType: listingData.listingType,
                title: listingData.title,
                description: listingData.description,
                city: listingData.city,
                area: listingData.area,
                neighborhood: listingData.neighborhood,
                latitude: listingData.latitude,
                longitude: listingData.longitude,
                accommodationType: listingData.accommodationType,
                totalRent: new client_1.Prisma.Decimal(listingData.totalRent),
                monthlyContribution: new client_1.Prisma.Decimal(listingData.monthlyContribution),
                depositAmount: listingData.depositAmount ? new client_1.Prisma.Decimal(listingData.depositAmount) : new client_1.Prisma.Decimal(0),
                utilityExpenses: listingData.utilityExpenses ? new client_1.Prisma.Decimal(listingData.utilityExpenses) : new client_1.Prisma.Decimal(0),
                availableSpaces: listingData.availableSpaces,
                currentOccupants: listingData.currentOccupants,
                maxOccupants: listingData.maxOccupants,
                bedrooms: listingData.bedrooms,
                bathrooms: listingData.bathrooms,
                isFurnished: listingData.isFurnished,
                amenities: listingData.amenities,
                moveInDate: listingData.moveInDate ? new Date(listingData.moveInDate) : null,
                durationOfStay: listingData.durationOfStay,
                profileCategory: listingData.profileCategory,
                permissionConfirmed: listingData.permissionConfirmed,
                images: listingData.images,
                videoUrl: listingData.videoUrl ?? null,
                status: roommates_types_js_1.RoommateListingStatus.PENDING,
                preferences: preferences
                    ? {
                        create: {
                            smoking: preferences.smoking,
                            pets: preferences.pets,
                            cleanliness: preferences.cleanliness,
                            sleepSchedule: preferences.sleepSchedule,
                            guests: preferences.guests,
                            workSchedule: preferences.workSchedule,
                            sharedKitchen: preferences.sharedKitchen,
                            livingEnvironment: preferences.livingEnvironment,
                            preferredGender: preferences.preferredGender,
                            preferredCategory: preferences.preferredCategory,
                        },
                    }
                    : undefined,
            },
            include: {
                preferences: true,
                creator: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        status: true,
                        phoneVerified: true,
                    },
                },
            },
        });
    }
    /**
     * Update an existing roommate listing
     */
    async updateListing(id, input) {
        const { preferences, ...listingData } = input;
        const data = {};
        if (listingData.title !== undefined)
            data.title = listingData.title;
        if (listingData.description !== undefined)
            data.description = listingData.description;
        if (listingData.city !== undefined)
            data.city = listingData.city;
        if (listingData.area !== undefined)
            data.area = listingData.area;
        if (listingData.neighborhood !== undefined)
            data.neighborhood = listingData.neighborhood;
        if (listingData.latitude !== undefined)
            data.latitude = listingData.latitude;
        if (listingData.longitude !== undefined)
            data.longitude = listingData.longitude;
        if (listingData.accommodationType !== undefined)
            data.accommodationType = listingData.accommodationType;
        if (listingData.totalRent !== undefined)
            data.totalRent = new client_1.Prisma.Decimal(listingData.totalRent);
        if (listingData.monthlyContribution !== undefined)
            data.monthlyContribution = new client_1.Prisma.Decimal(listingData.monthlyContribution);
        if (listingData.depositAmount !== undefined)
            data.depositAmount = new client_1.Prisma.Decimal(listingData.depositAmount);
        if (listingData.utilityExpenses !== undefined)
            data.utilityExpenses = new client_1.Prisma.Decimal(listingData.utilityExpenses);
        if (listingData.availableSpaces !== undefined)
            data.availableSpaces = listingData.availableSpaces;
        if (listingData.currentOccupants !== undefined)
            data.currentOccupants = listingData.currentOccupants;
        if (listingData.maxOccupants !== undefined)
            data.maxOccupants = listingData.maxOccupants;
        if (listingData.bedrooms !== undefined)
            data.bedrooms = listingData.bedrooms;
        if (listingData.bathrooms !== undefined)
            data.bathrooms = listingData.bathrooms;
        if (listingData.isFurnished !== undefined)
            data.isFurnished = listingData.isFurnished;
        if (listingData.amenities !== undefined)
            data.amenities = listingData.amenities;
        if (listingData.moveInDate !== undefined)
            data.moveInDate = listingData.moveInDate ? new Date(listingData.moveInDate) : null;
        if (listingData.durationOfStay !== undefined)
            data.durationOfStay = listingData.durationOfStay;
        if (listingData.profileCategory !== undefined)
            data.profileCategory = listingData.profileCategory;
        if (listingData.permissionConfirmed !== undefined)
            data.permissionConfirmed = listingData.permissionConfirmed;
        if (listingData.images !== undefined)
            data.images = listingData.images;
        if (listingData.videoUrl !== undefined)
            data.videoUrl = listingData.videoUrl;
        if (preferences) {
            data.preferences = {
                upsert: {
                    create: {
                        smoking: preferences.smoking,
                        pets: preferences.pets,
                        cleanliness: preferences.cleanliness,
                        sleepSchedule: preferences.sleepSchedule,
                        guests: preferences.guests,
                        workSchedule: preferences.workSchedule,
                        sharedKitchen: preferences.sharedKitchen,
                        livingEnvironment: preferences.livingEnvironment,
                        preferredGender: preferences.preferredGender,
                        preferredCategory: preferences.preferredCategory,
                    },
                    update: {
                        smoking: preferences.smoking,
                        pets: preferences.pets,
                        cleanliness: preferences.cleanliness,
                        sleepSchedule: preferences.sleepSchedule,
                        guests: preferences.guests,
                        workSchedule: preferences.workSchedule,
                        sharedKitchen: preferences.sharedKitchen,
                        livingEnvironment: preferences.livingEnvironment,
                        preferredGender: preferences.preferredGender,
                        preferredCategory: preferences.preferredCategory,
                    },
                },
            };
        }
        return prisma_js_1.prisma.roommateListing.update({
            where: { id },
            data,
            include: {
                preferences: true,
                creator: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        status: true,
                        phoneVerified: true,
                    },
                },
            },
        });
    }
    /**
     * Find listing by ID with full details
     */
    async findListingById(id) {
        return prisma_js_1.prisma.roommateListing.findFirst({
            where: {
                id,
                deletedAt: null,
            },
            include: {
                preferences: true,
                creator: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        status: true,
                        phoneVerified: true,
                        phone: true,
                        email: true,
                    },
                },
                _count: {
                    select: {
                        applications: {
                            where: {
                                status: { in: [roommates_types_js_1.RoommateApplicationStatus.PENDING, roommates_types_js_1.RoommateApplicationStatus.ACCEPTED] },
                            },
                        },
                    },
                },
            },
        });
    }
    /**
     * Search / discover roommate listings with cursor pagination
     */
    async findListings(query) {
        const where = {
            status: roommates_types_js_1.RoommateListingStatus.APPROVED,
            deletedAt: null,
        };
        if (query.listingType) {
            where.listingType = query.listingType;
        }
        if (query.city) {
            where.city = { contains: query.city, mode: "insensitive" };
        }
        if (query.area) {
            where.area = { contains: query.area, mode: "insensitive" };
        }
        if (query.neighborhood) {
            where.neighborhood = { contains: query.neighborhood, mode: "insensitive" };
        }
        if (query.minBudget || query.maxBudget) {
            where.monthlyContribution = {};
            if (query.minBudget)
                where.monthlyContribution.gte = new client_1.Prisma.Decimal(query.minBudget);
            if (query.maxBudget)
                where.monthlyContribution.lte = new client_1.Prisma.Decimal(query.maxBudget);
        }
        if (query.accommodationType) {
            where.accommodationType = query.accommodationType;
        }
        if (query.availableSpaces) {
            where.availableSpaces = { gte: query.availableSpaces };
        }
        if (query.profileCategory) {
            where.profileCategory = query.profileCategory;
        }
        if (query.isFurnished !== undefined) {
            where.isFurnished = query.isFurnished;
        }
        // Lifestyle filters
        if (query.smoking || query.pets || query.cleanliness || query.livingEnvironment) {
            where.preferences = {};
            if (query.smoking)
                where.preferences.smoking = query.smoking;
            if (query.pets)
                where.preferences.pets = query.pets;
            if (query.cleanliness)
                where.preferences.cleanliness = query.cleanliness;
            if (query.livingEnvironment)
                where.preferences.livingEnvironment = query.livingEnvironment;
        }
        const limit = query.limit || 20;
        const items = await prisma_js_1.prisma.roommateListing.findMany({
            where,
            take: limit + 1,
            cursor: query.cursor ? { id: query.cursor } : undefined,
            skip: query.cursor ? 1 : 0,
            orderBy: { createdAt: "desc" },
            include: {
                preferences: true,
                creator: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        status: true,
                        phoneVerified: true,
                    },
                },
            },
        });
        let nextCursor = null;
        if (items.length > limit) {
            const nextItem = items.pop();
            nextCursor = nextItem ? nextItem.id : null;
        }
        return {
            items,
            nextCursor,
        };
    }
    /**
     * Find listings created by a specific user
     */
    async findMyListings(userId) {
        return prisma_js_1.prisma.roommateListing.findMany({
            where: {
                userId,
                deletedAt: null,
            },
            orderBy: { createdAt: "desc" },
            include: {
                preferences: true,
                _count: {
                    select: {
                        applications: true,
                    },
                },
            },
        });
    }
    /**
     * Soft-delete a listing
     */
    async deleteListing(id) {
        return prisma_js_1.prisma.roommateListing.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                status: roommates_types_js_1.RoommateListingStatus.CLOSED,
            },
        });
    }
    /**
     * Update listing status (Admin or Creator closing it)
     */
    async updateListingStatus(id, status, rejectionReason) {
        return prisma_js_1.prisma.roommateListing.update({
            where: { id },
            data: {
                status: status,
                rejectionReason: rejectionReason || null,
            },
        });
    }
    /**
     * Submit an application
     */
    async createApplication(listingId, applicantId, input) {
        return prisma_js_1.prisma.roommateApplication.create({
            data: {
                listingId,
                applicantId,
                introduction: input.introduction,
                proposedContribution: input.proposedContribution
                    ? new client_1.Prisma.Decimal(input.proposedContribution)
                    : null,
                intendedMoveInDate: input.intendedMoveInDate
                    ? new Date(input.intendedMoveInDate)
                    : null,
                requirements: input.requirements,
                viewingRequested: input.viewingRequested,
                status: roommates_types_js_1.RoommateApplicationStatus.PENDING,
            },
            include: {
                applicant: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        email: true,
                        phone: true,
                        phoneVerified: true,
                        status: true,
                    },
                },
                listing: {
                    select: {
                        id: true,
                        title: true,
                        userId: true,
                        city: true,
                        area: true,
                        availableSpaces: true,
                    },
                },
            },
        });
    }
    /**
     * Find application by listing and applicant
     */
    async findApplication(listingId, applicantId) {
        return prisma_js_1.prisma.roommateApplication.findUnique({
            where: {
                listingId_applicantId: {
                    listingId,
                    applicantId,
                },
            },
        });
    }
    /**
     * Find application by ID
     */
    async findApplicationById(id) {
        return prisma_js_1.prisma.roommateApplication.findUnique({
            where: { id },
            include: {
                applicant: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        email: true,
                        phone: true,
                        phoneVerified: true,
                        status: true,
                    },
                },
                listing: {
                    include: {
                        creator: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                phone: true,
                            },
                        },
                    },
                },
            },
        });
    }
    /**
     * Find applications received by a host across their listings
     */
    async findReceivedApplications(hostUserId) {
        return prisma_js_1.prisma.roommateApplication.findMany({
            where: {
                listing: {
                    userId: hostUserId,
                    deletedAt: null,
                },
            },
            orderBy: { createdAt: "desc" },
            include: {
                applicant: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        email: true,
                        phone: true,
                        phoneVerified: true,
                        status: true,
                    },
                },
                listing: {
                    select: {
                        id: true,
                        title: true,
                        city: true,
                        area: true,
                        availableSpaces: true,
                        monthlyContribution: true,
                        status: true,
                    },
                },
            },
        });
    }
    /**
     * Find applications submitted by an applicant
     */
    async findMyApplications(applicantUserId) {
        return prisma_js_1.prisma.roommateApplication.findMany({
            where: {
                applicantId: applicantUserId,
            },
            orderBy: { createdAt: "desc" },
            include: {
                listing: {
                    include: {
                        creator: {
                            select: {
                                id: true,
                                name: true,
                                avatarUrl: true,
                                phone: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });
    }
    /**
     * Find applications for a specific listing (for host review)
     */
    async findListingApplications(listingId) {
        return prisma_js_1.prisma.roommateApplication.findMany({
            where: { listingId },
            orderBy: { createdAt: "desc" },
            include: {
                applicant: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        email: true,
                        phone: true,
                        phoneVerified: true,
                        status: true,
                    },
                },
            },
        });
    }
    /**
     * Safely accept an application using an atomic PostgreSQL transaction.
     * Ensures availableSpaces > 0 and decrements it, increments currentOccupants,
     * updates application status to 'accepted', and closes listing if availableSpaces reaches 0.
     */
    async acceptApplicationTransactional(applicationId, hostUserId) {
        return prisma_js_1.prisma.$transaction(async (tx) => {
            // 1. Fetch application with listing
            const application = await tx.roommateApplication.findUnique({
                where: { id: applicationId },
                include: {
                    listing: true,
                },
            });
            if (!application) {
                throw new Error("Application not found");
            }
            if (application.listing.userId !== hostUserId) {
                throw new Error("Forbidden: Only the listing creator can accept applications");
            }
            if (application.status !== roommates_types_js_1.RoommateApplicationStatus.PENDING) {
                throw new Error(`Cannot accept an application in '${application.status}' status`);
            }
            if (application.listing.availableSpaces <= 0) {
                throw new Error("Cannot accept application: No available spaces remaining in this listing");
            }
            // 2. Decrement available spaces and increment current occupants
            const newSpaces = application.listing.availableSpaces - 1;
            const newOccupants = application.listing.currentOccupants + 1;
            const newListingStatus = newSpaces === 0
                ? roommates_types_js_1.RoommateListingStatus.CLOSED
                : application.listing.status;
            await tx.roommateListing.update({
                where: { id: application.listingId },
                data: {
                    availableSpaces: newSpaces,
                    currentOccupants: newOccupants,
                    status: newListingStatus,
                },
            });
            // 3. Mark application as accepted
            const updatedApplication = await tx.roommateApplication.update({
                where: { id: applicationId },
                data: {
                    status: roommates_types_js_1.RoommateApplicationStatus.ACCEPTED,
                },
                include: {
                    applicant: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                        },
                    },
                    listing: {
                        select: {
                            id: true,
                            title: true,
                            availableSpaces: true,
                            status: true,
                        },
                    },
                },
            });
            return updatedApplication;
        });
    }
    /**
     * Reject an application
     */
    async rejectApplication(applicationId, hostNotes) {
        return prisma_js_1.prisma.roommateApplication.update({
            where: { id: applicationId },
            data: {
                status: roommates_types_js_1.RoommateApplicationStatus.REJECTED,
                hostNotes: hostNotes || null,
            },
            include: {
                applicant: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                listing: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
            },
        });
    }
    /**
     * Withdraw an application by applicant
     */
    async withdrawApplication(applicationId) {
        return prisma_js_1.prisma.roommateApplication.update({
            where: { id: applicationId },
            data: {
                status: roommates_types_js_1.RoommateApplicationStatus.WITHDRAWN,
            },
        });
    }
    /**
     * Save a roommate listing
     */
    async saveListing(userId, listingId) {
        return prisma_js_1.prisma.savedRoommateListing.upsert({
            where: {
                userId_listingId: {
                    userId,
                    listingId,
                },
            },
            create: {
                userId,
                listingId,
            },
            update: {},
        });
    }
    /**
     * Unsave a roommate listing
     */
    async unsaveListing(userId, listingId) {
        return prisma_js_1.prisma.savedRoommateListing.deleteMany({
            where: {
                userId,
                listingId,
            },
        });
    }
    /**
     * Check if listing is saved by user
     */
    async isListingSaved(userId, listingId) {
        const saved = await prisma_js_1.prisma.savedRoommateListing.findUnique({
            where: {
                userId_listingId: {
                    userId,
                    listingId,
                },
            },
        });
        return !!saved;
    }
    /**
     * Find saved listings for a user
     */
    async findSavedListings(userId) {
        return prisma_js_1.prisma.savedRoommateListing.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            include: {
                listing: {
                    include: {
                        preferences: true,
                        creator: {
                            select: {
                                id: true,
                                name: true,
                                avatarUrl: true,
                                status: true,
                                phoneVerified: true,
                            },
                        },
                    },
                },
            },
        });
    }
    /**
     * Create a report for a roommate listing
     */
    async createReport(reporterId, listingId, input) {
        return prisma_js_1.prisma.roommateReport.create({
            data: {
                reporterId,
                listingId,
                reason: input.reason,
                details: input.details,
            },
        });
    }
    /**
     * Admin: Find all listings for moderation
     */
    async findAllListingsAdmin(status) {
        return prisma_js_1.prisma.roommateListing.findMany({
            where: {
                status: status || undefined,
                deletedAt: null,
            },
            orderBy: { createdAt: "desc" },
            include: {
                creator: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        status: true,
                    },
                },
                _count: {
                    select: {
                        applications: true,
                        reports: true,
                    },
                },
            },
        });
    }
    /**
     * Admin: Find reports
     */
    async findReports(status) {
        return prisma_js_1.prisma.roommateReport.findMany({
            where: {
                status: status || undefined,
            },
            orderBy: { createdAt: "desc" },
            include: {
                reporter: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                listing: {
                    select: {
                        id: true,
                        title: true,
                        city: true,
                        area: true,
                        status: true,
                        userId: true,
                    },
                },
            },
        });
    }
    /**
     * Admin: Update report status
     */
    async updateReportStatus(id, status, adminNotes) {
        return prisma_js_1.prisma.roommateReport.update({
            where: { id },
            data: {
                status,
                adminNotes: adminNotes || null,
            },
        });
    }
}
exports.RoommateRepository = RoommateRepository;
exports.roommateRepository = new RoommateRepository();
