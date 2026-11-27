"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.favoriteService = exports.FavoriteService = void 0;
const favoriteRepository_js_1 = require("../repositories/favoriteRepository.js");
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const roomService_js_1 = require("./roomService.js");
class FavoriteService {
    async getUserFavorites(userId) {
        const rooms = await favoriteRepository_js_1.favoriteRepository.findUserFavorites(userId);
        return rooms.map((r) => roomService_js_1.roomService.mapRoomToItem(r));
    }
    async getUserFavoriteIds(userId) {
        return favoriteRepository_js_1.favoriteRepository.findUserFavoriteIds(userId);
    }
    async addFavorite(userId, roomId) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        await favoriteRepository_js_1.favoriteRepository.addFavorite(userId, roomId);
    }
    async removeFavorite(userId, roomId) {
        await favoriteRepository_js_1.favoriteRepository.removeFavorite(userId, roomId);
    }
}
exports.FavoriteService = FavoriteService;
exports.favoriteService = new FavoriteService();
