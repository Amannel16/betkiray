"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.viewingService = exports.ViewingService = void 0;
const viewingRepository_js_1 = require("../repositories/viewingRepository.js");
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const prisma_js_1 = require("../db/prisma.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const socket_js_1 = require("../realtime/socket.js");
const shared_1 = require("@yegnabet/shared");
class ViewingService {
    async createRequest(userId, dto) {
        const room = await roomRepository_js_1.roomRepository.findById(dto.roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId === userId) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "You cannot request a viewing tour for your own room listing.");
        }
        const viewing = await viewingRepository_js_1.viewingRepository.create({
            userId,
            roomId: dto.roomId,
            requestedDate: dto.requestedDate,
            requestedTime: dto.requestedTime,
            message: dto.message,
        });
        // Notify owner
        await prisma_js_1.prisma.notification.create({
            data: {
                userId: room.ownerId,
                type: "viewing_request",
                title: "New Viewing Tour Request 🗓️",
                message: `${viewing.user.name} requested to view "${room.title}" on ${dto.requestedDate} at ${dto.requestedTime}.`,
                link: "/owner/viewings",
            },
        });
        (0, socket_js_1.sendToUser)(room.ownerId, "viewing:updated", viewing);
        (0, socket_js_1.sendToUser)(room.ownerId, "notification:new", {
            type: "viewing_request",
            title: "New Viewing Tour Request 🗓️",
            message: `${viewing.user.name} requested to view "${room.title}" on ${dto.requestedDate} at ${dto.requestedTime}.`,
            link: "/owner/viewings",
        });
        return viewing;
    }
    async getMyRequests(userId, roles) {
        if (roles.includes(shared_1.AppRole.ADMIN)) {
            return viewingRepository_js_1.viewingRepository.findAll();
        }
        if (roles.includes(shared_1.AppRole.OWNER)) {
            return viewingRepository_js_1.viewingRepository.findByOwner(userId);
        }
        return viewingRepository_js_1.viewingRepository.findByRenter(userId);
    }
    async updateStatus(id, userId, status, isAdmin = false) {
        const viewing = await viewingRepository_js_1.viewingRepository.findById(id);
        if (!viewing) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.VIEWING_REQUEST_NOT_FOUND, "Viewing request not found.");
        }
        // Only room owner or admin can accept/decline; renter can cancel
        const isOwner = viewing.room.ownerId === userId;
        const isRenter = viewing.user.id === userId;
        if (!isOwner && !isAdmin && (!isRenter || status !== shared_1.ViewingStatus.CANCELLED)) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_INSUFFICIENT_ROLE, "You do not have permission to update this viewing request status.");
        }
        const updated = await viewingRepository_js_1.viewingRepository.updateStatus(id, status);
        // Notify renter if owner/admin changed status
        if (isOwner || isAdmin) {
            const statusTitle = status === shared_1.ViewingStatus.ACCEPTED
                ? "Viewing Tour Accepted! ✅"
                : status === shared_1.ViewingStatus.REJECTED
                    ? "Viewing Tour Declined"
                    : `Viewing Tour Status: ${status}`;
            await prisma_js_1.prisma.notification.create({
                data: {
                    userId: viewing.user.id,
                    type: "viewing_status",
                    title: statusTitle,
                    message: `Your viewing tour for "${viewing.room.title}" has been updated to "${status}".`,
                    link: "/profile/viewings",
                },
            });
            (0, socket_js_1.sendToUser)(viewing.user.id, "viewing:updated", updated);
            (0, socket_js_1.sendToUser)(viewing.user.id, "notification:new", {
                type: "viewing_status",
                title: statusTitle,
                message: `Your viewing tour for "${viewing.room.title}" has been updated to "${status}".`,
                link: "/profile/viewings",
            });
        }
        return updated;
    }
}
exports.ViewingService = ViewingService;
exports.viewingService = new ViewingService();
