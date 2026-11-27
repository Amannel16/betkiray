"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRoomTelegramStatus = exports.repostRoomToTelegram = exports.getAuditLogs = exports.setRoomStatus = exports.setUserStatus = exports.getRooms = exports.getUsers = exports.getPlatformStats = void 0;
const adminService_js_1 = require("../services/adminService.js");
const userRepository_js_1 = require("../repositories/userRepository.js");
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const shared_1 = require("@yegnabet/shared");
const getPlatformStats = async (_req, res, next) => {
    try {
        const stats = await adminService_js_1.adminService.getStats();
        res.status(200).json({
            success: true,
            data: stats,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPlatformStats = getPlatformStats;
const getUsers = async (req, res, next) => {
    try {
        const { status, role, search, cursor, limit } = req.query;
        const result = await userRepository_js_1.userRepository.findAll({
            status: status,
            role: role,
            search,
            cursor,
            limit: limit ? Number(limit) : 50,
        });
        res.status(200).json({
            success: true,
            data: result.items.map((u) => ({
                id: u.id,
                email: u.email,
                name: u.name,
                phone: u.phone,
                status: u.status,
                role: u.roles[0]?.role ?? shared_1.AppRole.RENTER,
                roles: u.roles.map((r) => r.role),
                referralCode: u.referralCode,
                createdAt: u.createdAt.toISOString(),
            })),
            nextCursor: result.nextCursor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getUsers = getUsers;
const getRooms = async (req, res, next) => {
    try {
        const { status, search, cursor, limit } = req.query;
        const result = await roomRepository_js_1.roomRepository.findAll({
            status: status && status !== "all" ? status : undefined,
            search,
            cursor,
            limit: limit ? Number(limit) : 50,
        });
        res.status(200).json({
            success: true,
            data: result.items.map((r) => ({
                id: r.id,
                title: r.title,
                description: r.description,
                shortDescription: r.shortDescription,
                city: r.city,
                area: r.area,
                price: Number(r.price),
                size: r.size,
                roomsCount: r.roomsCount,
                bathrooms: r.bathrooms,
                facilities: r.facilities,
                isAvailable: r.isAvailable,
                status: r.status,
                createdAt: r.createdAt.toISOString(),
                ownerName: r.owner.name,
                ownerEmail: r.owner.email,
                images: r.images,
            })),
            nextCursor: result.nextCursor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getRooms = getRooms;
const setUserStatus = async (req, res, next) => {
    try {
        const { status, reason } = req.body;
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers["user-agent"] || null;
        const user = await adminService_js_1.adminService.setUserStatus(req.user.id, req.params.id, status, reason, { ipAddress, userAgent });
        res.status(200).json({
            success: true,
            data: user,
            message: `User status updated to ${status}.`,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.setUserStatus = setUserStatus;
const setRoomStatus = async (req, res, next) => {
    try {
        const { status, reason } = req.body;
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers["user-agent"] || null;
        const room = await adminService_js_1.adminService.setRoomStatus(req.user.id, req.params.id, status, reason, { ipAddress, userAgent });
        res.status(200).json({
            success: true,
            data: room,
            message: `Room status updated to ${status}.`,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.setRoomStatus = setRoomStatus;
const getAuditLogs = async (req, res, next) => {
    try {
        const result = await adminService_js_1.adminService.getAuditLogs(req.query);
        res.status(200).json({
            success: true,
            data: result.items,
            nextCursor: result.nextCursor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAuditLogs = getAuditLogs;
const repostRoomToTelegram = async (req, res, next) => {
    try {
        const result = await adminService_js_1.adminService.repostRoomToTelegram(req.user.id, req.params.id);
        res.status(200).json({
            success: true,
            data: result,
            message: "Room broadcast to Telegram channel successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.repostRoomToTelegram = repostRoomToTelegram;
const getRoomTelegramStatus = async (req, res, next) => {
    try {
        const status = await adminService_js_1.adminService.getRoomTelegramStatus(req.params.id);
        res.status(200).json({
            success: true,
            data: status,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getRoomTelegramStatus = getRoomTelegramStatus;
