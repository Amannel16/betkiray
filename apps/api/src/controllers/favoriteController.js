"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeFavorite = exports.addFavorite = exports.getFavoriteIds = exports.getFavorites = void 0;
const favoriteService_js_1 = require("../services/favoriteService.js");
const getFavorites = async (req, res, next) => {
    try {
        const favorites = await favoriteService_js_1.favoriteService.getUserFavorites(req.user.id);
        res.status(200).json({
            success: true,
            data: favorites,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getFavorites = getFavorites;
const getFavoriteIds = async (req, res, next) => {
    try {
        const ids = await favoriteService_js_1.favoriteService.getUserFavoriteIds(req.user.id);
        res.status(200).json({
            success: true,
            data: ids,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getFavoriteIds = getFavoriteIds;
const addFavorite = async (req, res, next) => {
    try {
        await favoriteService_js_1.favoriteService.addFavorite(req.user.id, req.params.roomId);
        res.status(200).json({
            success: true,
            message: "Room added to favorites.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.addFavorite = addFavorite;
const removeFavorite = async (req, res, next) => {
    try {
        await favoriteService_js_1.favoriteService.removeFavorite(req.user.id, req.params.roomId);
        res.status(200).json({
            success: true,
            message: "Room removed from favorites.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.removeFavorite = removeFavorite;
