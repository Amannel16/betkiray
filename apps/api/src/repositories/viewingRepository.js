"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.viewingRepository = exports.ViewingRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
class ViewingRepository {
    async findById(id) {
        return prisma_js_1.prisma.viewingRequest.findUnique({
            where: { id },
            include: {
                room: { select: { id: true, title: true, ownerId: true } },
                user: { select: { id: true, name: true, phone: true, email: true } },
            },
        });
    }
    async findByRenter(renterId) {
        return prisma_js_1.prisma.viewingRequest.findMany({
            where: { userId: renterId },
            include: {
                room: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                        city: true,
                        area: true,
                        owner: { select: { id: true, name: true, phone: true } },
                        images: { take: 1, orderBy: { displayOrder: "asc" } },
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }
    async findByOwner(ownerId) {
        return prisma_js_1.prisma.viewingRequest.findMany({
            where: {
                room: { ownerId },
            },
            include: {
                room: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                        city: true,
                        area: true,
                        images: { take: 1, orderBy: { displayOrder: "asc" } },
                    },
                },
                user: {
                    select: { id: true, name: true, phone: true, email: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }
    async findAll() {
        return prisma_js_1.prisma.viewingRequest.findMany({
            include: {
                room: {
                    select: {
                        id: true,
                        title: true,
                        city: true,
                        area: true,
                        owner: { select: { id: true, name: true } },
                    },
                },
                user: {
                    select: { id: true, name: true, phone: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }
    async create(data) {
        return prisma_js_1.prisma.viewingRequest.create({
            data: {
                userId: data.userId,
                roomId: data.roomId,
                requestedDate: data.requestedDate,
                requestedTime: data.requestedTime,
                message: data.message ?? null,
            },
            include: {
                room: { select: { id: true, title: true, ownerId: true } },
                user: { select: { id: true, name: true } },
            },
        });
    }
    async updateStatus(id, status) {
        return prisma_js_1.prisma.viewingRequest.update({
            where: { id },
            data: { status },
            include: {
                room: { select: { id: true, title: true, ownerId: true } },
                user: { select: { id: true, name: true } },
            },
        });
    }
}
exports.ViewingRepository = ViewingRepository;
exports.viewingRepository = new ViewingRepository();
