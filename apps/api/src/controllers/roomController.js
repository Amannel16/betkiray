"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachRoomVideo = exports.attachDirectImages = exports.reorderRoomImages = exports.deleteRoomImage = exports.uploadRoomImages = exports.setRoomAvailability = exports.deleteRoom = exports.updateRoom = exports.createRoom = exports.getOwnerRooms = exports.getRoomById = exports.getRooms = void 0;
const roomService_js_1 = require("../services/roomService.js");
const roomImageService_js_1 = require("../services/roomImageService.js");
const shared_1 = require("@yegnabet/shared");
const getRooms = async (req, res, next) => {
    try {
        const result = await roomService_js_1.roomService.getApprovedRooms(req.query);
        res.status(200).json({
            success: true,
            data: result.items,
            nextCursor: result.nextCursor,
            hasMore: result.hasMore,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getRooms = getRooms;
const getRoomById = async (req, res, next) => {
    try {
        const room = await roomService_js_1.roomService.getRoomById(req.params.id, req.user);
        res.status(200).json({
            success: true,
            data: room,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getRoomById = getRoomById;
const getOwnerRooms = async (req, res, next) => {
    try {
        const rooms = await roomService_js_1.roomService.getOwnerRooms(req.user.id);
        res.status(200).json({
            success: true,
            data: rooms,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getOwnerRooms = getOwnerRooms;
const createRoom = async (req, res, next) => {
    try {
        const room = await roomService_js_1.roomService.createRoom(req.user.id, req.body);
        res.status(201).json({
            success: true,
            data: room,
            message: "Room listing created and submitted for administrator review.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createRoom = createRoom;
const updateRoom = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const room = await roomService_js_1.roomService.updateRoom(req.params.id, req.user.id, req.body, isAdmin);
        res.status(200).json({
            success: true,
            data: room,
            message: "Room listing updated successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateRoom = updateRoom;
const deleteRoom = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        await roomService_js_1.roomService.deleteRoom(req.params.id, req.user.id, isAdmin);
        res.status(200).json({
            success: true,
            message: "Room listing deleted successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteRoom = deleteRoom;
const setRoomAvailability = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const { isAvailable } = req.body;
        const room = await roomService_js_1.roomService.setAvailability(req.params.id, req.user.id, isAvailable, isAdmin);
        res.status(200).json({
            success: true,
            data: room,
            message: `Room marked as ${isAvailable ? "available" : "rented"}.`,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.setRoomAvailability = setRoomAvailability;
// Image management
const uploadRoomImages = async (req, res, next) => {
    try {
        const files = req.files;
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const uploaded = await roomImageService_js_1.roomImageService.uploadImages(req.params.id, req.user.id, files, isAdmin);
        res.status(201).json({
            success: true,
            data: uploaded,
            message: "Images uploaded successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.uploadRoomImages = uploadRoomImages;
const deleteRoomImage = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        await roomImageService_js_1.roomImageService.deleteImage(req.params.id, req.params.imageId, req.user.id, isAdmin);
        res.status(200).json({
            success: true,
            message: "Image deleted successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteRoomImage = deleteRoomImage;
const reorderRoomImages = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const { imageIds } = req.body;
        await roomImageService_js_1.roomImageService.reorderImages(req.params.id, imageIds, req.user.id, isAdmin);
        res.status(200).json({
            success: true,
            message: "Images reordered successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.reorderRoomImages = reorderRoomImages;
const attachDirectImages = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const { images } = req.body;
        const records = await roomImageService_js_1.roomImageService.attachDirectImages(req.params.id, req.user.id, images, isAdmin);
        res.status(201).json({
            success: true,
            data: records,
            message: "Images attached successfully without server RAM buffering.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.attachDirectImages = attachDirectImages;
const attachRoomVideo = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const { videoUrl, thumbnailUrl } = req.body;
        const updated = await roomService_js_1.roomService.updateRoom(req.params.id, req.user.id, { videoUrl }, isAdmin);
        res.status(200).json({
            success: true,
            data: updated,
            message: "Room video attached successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.attachRoomVideo = attachRoomVideo;
