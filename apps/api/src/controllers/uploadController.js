"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPresignedUploadUrl = void 0;
const node_crypto_1 = require("node:crypto");
const node_path_1 = __importDefault(require("node:path"));
const storageService_js_1 = require("../storage/storageService.js");
const env_js_1 = require("../config/env.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const getPresignedUploadUrl = async (req, res, next) => {
    try {
        if (process.env.VERCEL === "1" &&
            (!env_js_1.env.S3_ENDPOINT || env_js_1.env.S3_ENDPOINT.includes("localhost") || env_js_1.env.S3_ENDPOINT.includes("127.0.0.1"))) {
            throw new AppError_js_1.AppError(503, errorCodes_js_1.ErrorCodes.INTERNAL_SERVER_ERROR, "Cloudflare R2 storage is not configured on the backend (S3_ENDPOINT is missing).");
        }
        const { fileName, contentType, folder } = req.body;
        const userId = req.user?.id || "anonymous";
        // Clean filename and extract extension
        const parsed = node_path_1.default.parse(fileName);
        const safeExt = parsed.ext.toLowerCase() || (contentType.includes("video") ? ".mp4" : ".jpg");
        const safeBase = parsed.name.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
        const key = `${folder}/${userId}/${(0, node_crypto_1.randomUUID)()}-${safeBase}${safeExt}`;
        const { uploadUrl, publicUrl } = await storageService_js_1.storageService.getPresignedUploadUrl(key, contentType, 300 // 5 minutes TTL
        );
        res.status(200).json({
            success: true,
            data: {
                uploadUrl,
                publicUrl,
                key,
                expiresIn: 300,
            },
            message: "Presigned upload URL generated successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPresignedUploadUrl = getPresignedUploadUrl;
