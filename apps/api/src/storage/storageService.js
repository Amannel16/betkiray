"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageService = exports.StorageService = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
class StorageService {
    client;
    bucket;
    constructor() {
        this.bucket = env_js_1.env.S3_BUCKET;
        let cleanEndpoint = env_js_1.env.S3_ENDPOINT.replace(/\/$/, "");
        if (env_js_1.env.S3_FORCE_PATH_STYLE && cleanEndpoint.endsWith(`/${this.bucket}`)) {
            cleanEndpoint = cleanEndpoint.slice(0, -(this.bucket.length + 1));
        }
        this.client = new client_s3_1.S3Client({
            endpoint: cleanEndpoint,
            region: env_js_1.env.S3_REGION,
            credentials: {
                accessKeyId: env_js_1.env.S3_ACCESS_KEY,
                secretAccessKey: env_js_1.env.S3_SECRET_KEY,
            },
            forcePathStyle: env_js_1.env.S3_FORCE_PATH_STYLE,
            // Required for AWS SDK v3.729+ with Cloudflare R2 presigned PUT URLs from browsers
            requestChecksumCalculation: "WHEN_REQUIRED",
            responseChecksumValidation: "WHEN_REQUIRED",
        });
    }
    getPublicUrl(key) {
        const endpoint = env_js_1.env.S3_PUBLIC_ENDPOINT.replace(/\/$/, "");
        // If S3_PUBLIC_ENDPOINT is a dedicated bucket domain (like https://<hash>.r2.dev or CDN domain)
        if (endpoint.includes(".r2.dev") ||
            (!env_js_1.env.S3_FORCE_PATH_STYLE && !endpoint.includes(`/${this.bucket}`))) {
            return `${endpoint}/${key}`;
        }
        return `${endpoint}/${this.bucket}/${key}`;
    }
    async getPresignedUploadUrl(key, contentType, expiresInSeconds = 300) {
        try {
            const command = new client_s3_1.PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                ContentType: contentType,
            });
            const uploadUrl = await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, {
                expiresIn: expiresInSeconds,
            });
            const publicUrl = this.getPublicUrl(key);
            return {
                uploadUrl,
                publicUrl,
                key,
            };
        }
        catch (error) {
            logger_js_1.logger.error({ error, key }, "Failed to generate presigned upload URL");
            throw error;
        }
    }
    async uploadFile(key, body, contentType) {
        try {
            const command = new client_s3_1.PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                Body: body,
                ContentType: contentType,
            });
            await this.client.send(command);
            return this.getPublicUrl(key);
        }
        catch (error) {
            logger_js_1.logger.error({ error, key }, "Failed to upload file to S3 storage");
            throw error;
        }
    }
    async deleteFile(keyOrUrl) {
        try {
            // Extract key if full URL was provided
            let key = keyOrUrl;
            if (keyOrUrl.includes(`/${this.bucket}/`)) {
                key = keyOrUrl.split(`/${this.bucket}/`)[1];
            }
            else if (keyOrUrl.startsWith("http://") || keyOrUrl.startsWith("https://")) {
                try {
                    const urlObj = new URL(keyOrUrl);
                    key = urlObj.pathname.replace(/^\//, "");
                }
                catch {
                    // ignore parsing error
                }
            }
            const command = new client_s3_1.DeleteObjectCommand({
                Bucket: this.bucket,
                Key: key,
            });
            await this.client.send(command);
        }
        catch (error) {
            logger_js_1.logger.error({ error, keyOrUrl }, "Failed to delete file from S3 storage");
            // Don't fail the operation if file doesn't exist
        }
    }
}
exports.StorageService = StorageService;
exports.storageService = new StorageService();
