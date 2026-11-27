"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.favoriteRepository = exports.FavoriteRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
class FavoriteRepository {
    async findUserFavorites(userId) {
        const favorites = await prisma_js_1.prisma.favorite.findMany({
            where: {
                userId,
                room: { deletedAt: null },
            },
            orderBy: { createdAt: "desc" },
            include: {
                room: {
                    include: {
                        images: { orderBy: { displayOrder: "asc" } },
                        owner: { select: { id: true, name: true } },
                    },
                },
            },
        });
        return favorites.map((f) => f.room);
    }
    async findUserFavoriteIds(userId) {
        const favorites = await prisma_js_1.prisma.favorite.findMany({
            where: { userId },
            select: { roomId: true },
        });
        return favorites.map((f) => f.roomId);
    }
    async addFavorite(userId, roomId) {
        return prisma_js_1.prisma.favorite.upsert({
            where: {
                userId_roomId: { userId, roomId },
            },
            update: {},
            create: { userId, roomId },
        });
    }
    async removeFavorite(userId, roomId) {
        return prisma_js_1.prisma.favorite.deleteMany({
            where: { userId, roomId },
        });
    }
    async isFavorited(userId, roomId) {
        const fav = await prisma_js_1.prisma.favorite.findUnique({
            where: {
                userId_roomId: { userId, roomId },
            },
        });
        return !!fav;
    }
}
exports.FavoriteRepository = FavoriteRepository;
exports.favoriteRepository = new FavoriteRepository();
