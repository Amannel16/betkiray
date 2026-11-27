"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomRepository = exports.RoomRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
const client_1 = require("@prisma/client");
class RoomRepository {
    async findApprovedRooms(options) {
        const { city, minPrice, maxPrice, minSize, maxSize, rooms, bathrooms, facilities, q, cursor, limit = 24, sort = "featured", swLat, swLng, neLat, neLng, } = options;
        const where = {
            status: client_1.ApprovalStatus.approved,
            isAvailable: true,
            deletedAt: null,
            ...(city && city !== "any" ? { city: { equals: city, mode: "insensitive" } } : {}),
            ...(minPrice !== undefined || maxPrice !== undefined
                ? {
                    price: {
                        ...(minPrice !== undefined ? { gte: minPrice } : {}),
                        ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
                    },
                }
                : {}),
            ...(minSize !== undefined || maxSize !== undefined
                ? {
                    size: {
                        ...(minSize !== undefined ? { gte: minSize } : {}),
                        ...(maxSize !== undefined ? { lte: maxSize } : {}),
                    },
                }
                : {}),
            ...(rooms ? { roomsCount: { gte: rooms } } : {}),
            ...(bathrooms ? { bathrooms: { gte: bathrooms } } : {}),
            ...(facilities && facilities.length > 0
                ? { facilities: { hasEvery: facilities } }
                : {}),
            ...(q
                ? (() => {
                    const tokens = q.trim().split(/\s+/).filter(Boolean);
                    if (tokens.length <= 1) {
                        return {
                            OR: [
                                { title: { contains: q, mode: "insensitive" } },
                                { area: { contains: q, mode: "insensitive" } },
                                { city: { contains: q, mode: "insensitive" } },
                                { description: { contains: q, mode: "insensitive" } },
                                { shortDescription: { contains: q, mode: "insensitive" } },
                            ],
                        };
                    }
                    return {
                        AND: tokens.map((tok) => ({
                            OR: [
                                { title: { contains: tok, mode: "insensitive" } },
                                { area: { contains: tok, mode: "insensitive" } },
                                { city: { contains: tok, mode: "insensitive" } },
                                { description: { contains: tok, mode: "insensitive" } },
                                { shortDescription: { contains: tok, mode: "insensitive" } },
                            ],
                        })),
                    };
                })()
                : {}),
            ...(swLat !== undefined && swLng !== undefined && neLat !== undefined && neLng !== undefined
                ? {
                    latitude: { gte: swLat, lte: neLat },
                    longitude: { gte: swLng, lte: neLng },
                }
                : options.lat !== undefined && options.lng !== undefined
                    ? (() => {
                        const r = options.radiusKm ?? 10;
                        const dLat = r / 111.0;
                        const dLng = r / (111.0 * Math.cos((options.lat * Math.PI) / 180));
                        return {
                            latitude: { gte: options.lat - dLat, lte: options.lat + dLat },
                            longitude: { gte: options.lng - dLng, lte: options.lng + dLng },
                        };
                    })()
                    : {}),
        };
        let orderBy = [
            { isFeatured: "desc" },
            { createdAt: "desc" },
        ];
        if (sort === "newest") {
            orderBy = [{ createdAt: "desc" }];
        }
        else if (sort === "price_asc") {
            orderBy = [{ price: "asc" }, { createdAt: "desc" }];
        }
        else if (sort === "price_desc") {
            orderBy = [{ price: "desc" }, { createdAt: "desc" }];
        }
        const roomsList = await prisma_js_1.prisma.room.findMany({
            where,
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy,
            include: {
                images: {
                    orderBy: { displayOrder: "asc" },
                },
                owner: {
                    select: { id: true, name: true },
                },
            },
        });
        let nextCursor = null;
        if (roomsList.length > limit) {
            const nextItem = roomsList.pop();
            nextCursor = nextItem?.id ?? null;
        }
        return { items: roomsList, nextCursor };
    }
    async findById(id) {
        return prisma_js_1.prisma.room.findFirst({
            where: { id, deletedAt: null },
            include: {
                images: {
                    orderBy: { displayOrder: "asc" },
                },
                owner: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                        email: true,
                        status: true,
                    },
                },
            },
        });
    }
    async findByOwnerId(ownerId) {
        return prisma_js_1.prisma.room.findMany({
            where: { ownerId, deletedAt: null },
            orderBy: { createdAt: "desc" },
            include: {
                images: {
                    orderBy: { displayOrder: "asc" },
                },
            },
        });
    }
    async create(data) {
        return prisma_js_1.prisma.room.create({
            data: {
                title: data.title,
                description: data.description,
                shortDescription: data.shortDescription,
                size: data.size,
                roomsCount: data.roomsCount,
                bathrooms: data.bathrooms,
                price: data.price,
                city: data.city,
                area: data.area,
                facilities: data.facilities,
                latitude: data.latitude,
                longitude: data.longitude,
                videoUrl: data.videoUrl ?? null,
                videoThumbnailUrl: data.videoThumbnailUrl ?? null,
                ownerId: data.ownerId,
                isDuplicateLikely: data.isDuplicateLikely ?? false,
                duplicateOfId: data.duplicateOfId ?? null,
                status: client_1.ApprovalStatus.pending,
                images: data.images && data.images.length > 0
                    ? {
                        create: data.images.map((img, idx) => ({
                            url: img.url,
                            description: img.description ?? null,
                            displayOrder: img.displayOrder ?? idx,
                        })),
                    }
                    : undefined,
            },
            include: {
                images: { orderBy: { displayOrder: "asc" } },
            },
        });
    }
    async update(id, data) {
        return prisma_js_1.prisma.room.update({
            where: { id },
            data,
            include: {
                images: { orderBy: { displayOrder: "asc" } },
            },
        });
    }
    async softDelete(id) {
        return prisma_js_1.prisma.room.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async addImage(data) {
        return prisma_js_1.prisma.roomImage.create({
            data: {
                roomId: data.roomId,
                url: data.url,
                thumbnailUrl: data.thumbnailUrl,
                description: data.description,
                displayOrder: data.displayOrder ?? 0,
            },
        });
    }
    async addImages(roomId, images) {
        return prisma_js_1.prisma.$transaction(images.map((img, idx) => prisma_js_1.prisma.roomImage.create({
            data: {
                roomId,
                url: img.url,
                thumbnailUrl: img.thumbnailUrl ?? null,
                description: img.description ?? null,
                displayOrder: img.displayOrder ?? idx,
            },
        })));
    }
    async deleteImage(imageId) {
        return prisma_js_1.prisma.roomImage.delete({
            where: { id: imageId },
        });
    }
    async reorderImages(roomId, orderedImageIds) {
        return prisma_js_1.prisma.$transaction(orderedImageIds.map((id, index) => prisma_js_1.prisma.roomImage.update({
            where: { id, roomId },
            data: { displayOrder: index },
        })));
    }
    async countRoomsByStatus() {
        const counts = await prisma_js_1.prisma.room.groupBy({
            by: ["status"],
            where: { deletedAt: null },
            _count: true,
        });
        return counts;
    }
    async findAll(options) {
        const { status, search, cursor, limit = 50 } = options;
        const where = {
            deletedAt: null,
            ...(status ? { status } : {}),
            ...(search
                ? {
                    OR: [
                        { title: { contains: search, mode: "insensitive" } },
                        { city: { contains: search, mode: "insensitive" } },
                        { area: { contains: search, mode: "insensitive" } },
                    ],
                }
                : {}),
        };
        const items = await prisma_js_1.prisma.room.findMany({
            where,
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "desc" },
            include: {
                owner: { select: { id: true, name: true, email: true, phone: true } },
                images: { orderBy: { displayOrder: "asc" } },
            },
        });
        let nextCursor = null;
        if (items.length > limit) {
            const nextItem = items.pop();
            nextCursor = nextItem?.id ?? null;
        }
        return { items, nextCursor };
    }
}
exports.RoomRepository = RoomRepository;
exports.roomRepository = new RoomRepository();
