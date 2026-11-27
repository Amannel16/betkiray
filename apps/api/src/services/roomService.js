"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomService = exports.RoomService = void 0;
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const shared_1 = require("@yegnabet/shared");
const telegramQueue_js_1 = require("../jobs/telegramQueue.js");
const duplicateDetectionService_js_1 = require("./duplicateDetectionService.js");
class RoomService {
    mapRoomToItem(room) {
        const isBoostActive = !!room.isFeatured &&
            (!room.boostExpiresAt || new Date(room.boostExpiresAt) > new Date());
        const sortedImages = (room.images ?? [])
            .slice()
            .sort((a, b) => a.displayOrder - b.displayOrder);
        const images = sortedImages.length > 0
            ? sortedImages.map((i) => ({
                id: i.id,
                url: i.url,
                thumbnailUrl: i.thumbnailUrl ?? null,
                description: i.description ?? null,
                display_order: i.displayOrder,
            }))
            : [
                {
                    id: `${room.id}-default`,
                    url: (0, shared_1.getDefaultImageFor)(room.roomsCount),
                    thumbnailUrl: null,
                    description: "Default room image",
                    display_order: 0,
                },
            ];
        return {
            id: room.id,
            title: room.title,
            description: room.description,
            shortDescription: room.shortDescription,
            images,
            size: room.size,
            rooms: room.roomsCount,
            bathrooms: room.bathrooms,
            price: Number(room.price),
            location: {
                city: room.city,
                area: room.area,
            },
            facilities: room.facilities ?? [],
            isAvailable: room.isAvailable,
            ownerId: room.ownerId,
            ownerName: room.owner?.name ?? "Room Owner",
            status: room.status,
            isFeatured: isBoostActive,
            latitude: room.latitude ?? null,
            longitude: room.longitude ?? null,
            videoUrl: room.videoUrl ?? null,
            videoThumbnailUrl: room.videoThumbnailUrl ?? null,
            createdAt: room.createdAt.toISOString(),
        };
    }
    async getApprovedRooms(options) {
        const { items, nextCursor } = await roomRepository_js_1.roomRepository.findApprovedRooms(options);
        const mapped = items.map((r) => this.mapRoomToItem(r));
        return {
            items: mapped,
            nextCursor,
            hasMore: !!nextCursor,
        };
    }
    async getRoomById(id, requestingUser) {
        const room = await roomRepository_js_1.roomRepository.findById(id);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        const base = this.mapRoomToItem(room);
        // PII Rule: Only reveal owner's phone/email if requesting user is authenticated & approved (or is admin/owner)
        const canSeePII = requestingUser &&
            (requestingUser.status === shared_1.ApprovalStatus.APPROVED ||
                requestingUser.roles.includes(shared_1.AppRole.ADMIN) ||
                requestingUser.id === room.ownerId);
        return {
            ...base,
            ownerPhone: canSeePII ? (room.owner?.phone ?? null) : null,
            ownerEmail: canSeePII ? (room.owner?.email ?? null) : null,
        };
    }
    async getOwnerRooms(ownerId) {
        const rooms = await roomRepository_js_1.roomRepository.findByOwnerId(ownerId);
        return rooms.map((r) => this.mapRoomToItem(r));
    }
    async createRoom(ownerId, dto) {
        const duplicateCheck = await duplicateDetectionService_js_1.duplicateDetectionService.detectDuplicate({
            title: dto.title,
            description: dto.description,
            city: dto.city,
            area: dto.area,
            price: dto.price,
            roomsCount: dto.roomsCount ?? 1,
            bathrooms: dto.bathrooms ?? 1,
        });
        const room = await roomRepository_js_1.roomRepository.create({
            ...dto,
            ownerId,
            isDuplicateLikely: duplicateCheck.isDuplicate,
            duplicateOfId: duplicateCheck.duplicateOfId ?? null,
            images: dto.images?.map((img, idx) => ({
                url: img.url,
                description: img.description,
                displayOrder: img.display_order ?? idx,
            })),
        });
        return this.mapRoomToItem(room);
    }
    async updateRoom(id, ownerId, dto, isAdmin = false) {
        const room = await roomRepository_js_1.roomRepository.findById(id);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You can only modify your own room listings.");
        }
        const updated = await roomRepository_js_1.roomRepository.update(id, {
            ...(dto.title !== undefined ? { title: dto.title } : {}),
            ...(dto.description !== undefined ? { description: dto.description } : {}),
            ...(dto.shortDescription !== undefined ? { shortDescription: dto.shortDescription } : {}),
            ...(dto.size !== undefined ? { size: dto.size } : {}),
            ...(dto.roomsCount !== undefined ? { roomsCount: dto.roomsCount } : {}),
            ...(dto.bathrooms !== undefined ? { bathrooms: dto.bathrooms } : {}),
            ...(dto.price !== undefined ? { price: dto.price } : {}),
            ...(dto.city !== undefined ? { city: dto.city } : {}),
            ...(dto.area !== undefined ? { area: dto.area } : {}),
            ...(dto.facilities !== undefined ? { facilities: dto.facilities } : {}),
            ...(dto.isAvailable !== undefined ? { isAvailable: dto.isAvailable } : {}),
            ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
            ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
            ...(dto.videoUrl !== undefined ? { videoUrl: dto.videoUrl } : {}),
        });
        if (room.status === shared_1.ApprovalStatus.APPROVED) {
            await (0, telegramQueue_js_1.enqueueTelegramJob)("EDIT_ROOM", { roomId: id });
        }
        return this.mapRoomToItem(updated);
    }
    async deleteRoom(id, ownerId, isAdmin = false) {
        const room = await roomRepository_js_1.roomRepository.findById(id);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You can only delete your own room listings.");
        }
        await roomRepository_js_1.roomRepository.softDelete(id);
        if (room.status === shared_1.ApprovalStatus.APPROVED) {
            await (0, telegramQueue_js_1.enqueueTelegramJob)("DELETE_ROOM", { roomId: id });
        }
    }
    async setAvailability(id, ownerId, isAvailable, isAdmin = false) {
        const room = await roomRepository_js_1.roomRepository.findById(id);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "Not your room.");
        }
        const updated = await roomRepository_js_1.roomRepository.update(id, { isAvailable });
        return this.mapRoomToItem(updated);
    }
}
exports.RoomService = RoomService;
exports.roomService = new RoomService();
