"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPresignedUploadUrl = void 0;
const node_crypto_1 = require("node:crypto");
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
        const { contentType, fileSize, fileType, folder } = req.body;
        const uploadId = (0, node_crypto_1.randomUUID)();
        const key = `${folder}/${req.user.id}/${fileType}/${uploadId}`;
        const expiresIn = 300;
        const uploadUrl = await storageService_js_1.storageService.getPresignedUploadUrl(key, contentType, fileSize, expiresIn);
        res.status(200).json({
            success: true,
            data: {
                uploadUrl,
                uploadId,
                expiresIn,
            },
            message: "Presigned upload URL generated successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPresignedUploadUrl = getPresignedUploadUrl;

exports.finalizeUpload = async (req, res, next) => {
    try {
        const data = await storageService_js_1.storageService.finalizeUpload(req.user.id, req.body);
        res.status(200).json({ success: true, data });
    }
    catch (error) {
        next(error);
    }
};
