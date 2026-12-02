"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = exports.UserRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
const client_1 = require("@prisma/client");
class UserRepository {
    async findById(id) {
        return prisma_js_1.prisma.user.findFirst({
            where: { id, deletedAt: null },
            include: { roles: true },
        });
    }
    async findByEmail(email) {
        return prisma_js_1.prisma.user.findFirst({
            where: { email: email.toLowerCase(), deletedAt: null },
            include: { roles: true },
        });
    }
    async findByReferralCode(code) {
        return prisma_js_1.prisma.user.findFirst({
            where: { referralCode: code.toUpperCase(), deletedAt: null },
        });
    }
    async create(data) {
        return prisma_js_1.prisma.$transaction(async (tx) => {
            // Create user
            const user = await tx.user.create({
                data: {
                    email: data.email.toLowerCase(),
                    passwordHash: data.passwordHash,
                    name: data.name,
                    phone: data.phone ?? null,
                    status: client_1.ApprovalStatus.pending,
                    referralCode: data.referralCode,
                    referredById: data.referredById ?? null,
                    roles: {
                        create: [{ role: data.role }],
                    },
                    notificationPreference: {
                        create: {},
                    },
                    notifications: {
                        create: {
                            type: "welcome",
                            title: "Welcome to Betkiray!",
                            message: "Thanks for joining. Your account is currently pending administrator approval.",
                            link: "/",
                        },
                    },
                },
                include: { roles: true },
            });
            // If referred, create pending referral record
            if (data.referredById) {
                await tx.referral.create({
                    data: {
                        referrerId: data.referredById,
                        referredId: user.id,
                        status: "pending",
                    },
                });
            }
            return user;
        });
    }
    async updateStatus(id, status, rejectionReason) {
        return prisma_js_1.prisma.user.update({
            where: { id },
            data: {
                status,
                rejectionReason: status === client_1.ApprovalStatus.rejected ? rejectionReason : null,
            },
            include: { roles: true },
        });
    }
    async updatePassword(id, passwordHash) {
        return prisma_js_1.prisma.user.update({
            where: { id },
            data: { passwordHash },
        });
    }
    async updateProfile(id, data) {
        return prisma_js_1.prisma.user.update({
            where: { id },
            data,
            include: { roles: true },
        });
    }
    async softDelete(id) {
        return prisma_js_1.prisma.user.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async findAll(query) {
        const { status, role, search, cursor, limit = 50 } = query;
        const where = {
            deletedAt: null,
            ...(status ? { status } : {}),
            ...(role ? { roles: { some: { role } } } : {}),
            ...(search
                ? {
                    OR: [
                        { name: { contains: search, mode: "insensitive" } },
                        { email: { contains: search, mode: "insensitive" } },
                        { phone: { contains: search, mode: "insensitive" } },
                    ],
                }
                : {}),
        };
        const users = await prisma_js_1.prisma.user.findMany({
            where,
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "desc" },
            include: { roles: true },
        });
        let nextCursor = null;
        if (users.length > limit) {
            const nextItem = users.pop();
            nextCursor = nextItem?.id ?? null;
        }
        return { items: users, nextCursor };
    }
}
exports.UserRepository = UserRepository;
exports.userRepository = new UserRepository();
