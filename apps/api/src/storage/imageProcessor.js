"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processRoomImage = processRoomImage;
const sharp_1 = __importDefault(require("sharp"));
async function processRoomImage(inputBuffer) {
    // 1. Process full display image (strip EXIF, resize if > 1600px, convert to WebP quality 85)
    const fullBuffer = await (0, sharp_1.default)(inputBuffer)
        .rotate() // auto-orient based on EXIF before stripping
        .resize({
        width: 1600,
        height: 1200,
        fit: "inside",
        withoutEnlargement: true,
    })
        .withMetadata({ exif: {} }) // Strip EXIF & GPS
        .webp({ quality: 85 })
        .toBuffer();
    // 2. Generate thumbnail (400x300 cover crop for fast lists and previews)
    const thumbnailBuffer = await (0, sharp_1.default)(inputBuffer)
        .rotate()
        .resize({
        width: 400,
        height: 300,
        fit: "cover",
        position: "center",
    })
        .withMetadata({ exif: {} })
        .webp({ quality: 80 })
        .toBuffer();
    return {
        fullBuffer,
        thumbnailBuffer,
        fullMimeType: "image/webp",
        thumbnailMimeType: "image/webp",
    };
}
