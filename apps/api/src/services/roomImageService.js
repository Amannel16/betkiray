"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomImageService = exports.RoomImageService = void 0;
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const storageService_js_1 = require("../storage/storageService.js");
const imageProcessor_js_1 = require("../storage/imageProcessor.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const shared_1 = require("@yegnabet/shared");
const node_crypto_1 = require("node:crypto");
class RoomImageService {
    async uploadImages(roomId, ownerId, files, isAdmin = false) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You can only upload images to your own rooms.");
        }
        const currentCount = room.images.length;
        if (currentCount + files.length > shared_1.MAX_ROOM_IMAGES) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.IMAGE_LIMIT_REACHED, `Maximum ${shared_1.MAX_ROOM_IMAGES} images allowed per room. You already have ${currentCount}.`);
        }
        const uploadedImages = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const imageId = (0, node_crypto_1.randomUUID)();
            // Process with Sharp (strip EXIF, resize to WebP, generate thumbnail)
            const { fullBuffer, thumbnailBuffer } = await (0, imageProcessor_js_1.processRoomImage)(file.buffer);
            const fullKey = `rooms/${roomId}/${imageId}.webp`;
            const thumbKey = `rooms/${roomId}/${imageId}-thumb.webp`;
            const [fullUrl, thumbUrl] = await Promise.all([
                storageService_js_1.storageService.uploadFile(fullKey, fullBuffer, "image/webp"),
                storageService_js_1.storageService.uploadFile(thumbKey, thumbnailBuffer, "image/webp"),
            ]);
            const imageRecord = await roomRepository_js_1.roomRepository.addImage({
                roomId,
                url: fullUrl,
                thumbnailUrl: thumbUrl,
                description: null,
                displayOrder: currentCount + i,
            });
            uploadedImages.push(imageRecord);
        }
        return uploadedImages;
    }
    async attachDirectImages(roomId, ownerId, images, isAdmin = false) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You can only upload images to your own rooms.");
        }
        const currentCount = room.images.length;
        if (currentCount + images.length > shared_1.MAX_ROOM_IMAGES) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.IMAGE_LIMIT_REACHED, `Maximum ${shared_1.MAX_ROOM_IMAGES} images allowed per room. You already have ${currentCount}.`);
        }
        const imageBase = storageService_js_1.storageService.getPublicUrl(`rooms/${ownerId}/`);
        const records = await roomRepository_js_1.roomRepository.addImages(roomId, images.map((img, idx) => {
            const filename = img.url.slice(imageBase.length);
            if (!img.url.startsWith(imageBase) ||
                !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.webp$/.test(filename)) {
                throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Attach images published by your account.");
            }
            return {
                url: img.url,
                thumbnailUrl: img.url.replace(/\.webp$/, "-thumb.webp"),
                description: img.description ?? null,
                displayOrder: currentCount + idx,
            };
        }));
        return records;
    }
    async deleteImage(roomId, imageId, ownerId, isAdmin = false) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER);
        }
        const image = room.images.find((img) => img.id === imageId);
        if (!image) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Image not found.");
        }
        await storageService_js_1.storageService.deleteFile(image.url);
        if (image.thumbnailUrl) {
            await storageService_js_1.storageService.deleteFile(image.thumbnailUrl);
        }
        await roomRepository_js_1.roomRepository.deleteImage(imageId);
    }
    async reorderImages(roomId, orderedImageIds, ownerId, isAdmin = false) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId && !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER);
        }
        await roomRepository_js_1.roomRepository.reorderImages(roomId, orderedImageIds);
    }
}
exports.RoomImageService = RoomImageService;
exports.roomImageService = new RoomImageService();
