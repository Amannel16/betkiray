"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageService = exports.StorageService = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
const { ALLOWED_IMAGE_MIME_TYPES, ALLOWED_VIDEO_MIME_TYPES, MAX_IMAGE_FILE_SIZE, MAX_VIDEO_FILE_SIZE } = require("@yegnabet/shared");
const { AppError } = require("../errors/AppError.js");
const { ErrorCodes } = require("../errors/errorCodes.js");
const { processRoomImage } = require("./imageProcessor.js");

const videoExtensions = {
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
};

class StorageService {
    constructor() {
        this.bucket = env_js_1.env.S3_BUCKET;
        this.uploadBucket = env_js_1.env.S3_UPLOAD_BUCKET;
        let cleanEndpoint = env_js_1.env.S3_ENDPOINT.replace(/\/$/, "");
        if (env_js_1.env.S3_FORCE_PATH_STYLE && cleanEndpoint.endsWith(`/${this.bucket}`)) {
            cleanEndpoint = cleanEndpoint.slice(0, -(this.bucket.length + 1));
        }
        const options = {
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
        };
        this.client = new client_s3_1.S3Client(options);
        this.uploadSigner = env_js_1.env.S3_UPLOAD_ENDPOINT
            ? new client_s3_1.S3Client({ ...options, endpoint: env_js_1.env.S3_UPLOAD_ENDPOINT })
            : this.client;
    }
    getPublicBucketUrl() {
        if (env_js_1.env.S3_PUBLIC_BUCKET_URL) {
            return env_js_1.env.S3_PUBLIC_BUCKET_URL.replace(/\/+$/, "");
        }
        const endpoint = new URL(env_js_1.env.S3_PUBLIC_ENDPOINT);
        const base = endpoint.href.replace(/\/+$/, "");
        const usesBucketPath = env_js_1.env.S3_FORCE_PATH_STYLE &&
            (endpoint.origin === new URL(env_js_1.env.S3_ENDPOINT).origin ||
                ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname));
        return usesBucketPath && !endpoint.pathname.replace(/\/+$/, "").endsWith(`/${this.bucket}`)
            ? `${base}/${this.bucket}`
            : base;
    }
    getPublicUrl(key) {
        return `${this.getPublicBucketUrl()}/${key.split("/").map(encodeURIComponent).join("/")}`;
    }
    assertPrivateUploadBucket() {
        if (this.uploadBucket === this.bucket) {
            throw new AppError(503, ErrorCodes.INTERNAL_SERVER_ERROR, "A separate private upload bucket is required.");
        }
    }
    async getPresignedUploadUrl(key, contentType, fileSize, expiresInSeconds = 300) {
        this.assertPrivateUploadBucket();
        try {
            const command = new client_s3_1.PutObjectCommand({
                Bucket: this.uploadBucket,
                Key: key,
                ContentType: contentType,
                ContentLength: fileSize,
            });
            return await (0, s3_request_presigner_1.getSignedUrl)(this.uploadSigner, command, {
                expiresIn: expiresInSeconds,
                signableHeaders: new Set(["content-length", "content-type"]),
            });
        }
        catch (error) {
            logger_js_1.logger.error({ error, key }, "Failed to generate presigned upload URL");
            throw error;
        }
    }
    async finalizeUpload(userId, { folder, fileType, uploadId }) {
        this.assertPrivateUploadBucket();
        const destination = `${folder}/${userId}/${uploadId}`;
        const sourceKey = `${folder}/${userId}/${fileType}/${uploadId}`;
        const source = { Bucket: this.uploadBucket, Key: sourceKey };
        let metadata;
        try {
            metadata = await this.client.send(new client_s3_1.HeadObjectCommand(source));
        }
        catch (error) {
            if (error.$metadata?.httpStatusCode === 404) {
                throw AppError.notFound(ErrorCodes.NOT_FOUND, "Upload not found.");
            }
            throw error;
        }
        const isImage = fileType === "image";
        const allowedTypes = isImage ? ALLOWED_IMAGE_MIME_TYPES : ALLOWED_VIDEO_MIME_TYPES;
        const maxSize = isImage ? MAX_IMAGE_FILE_SIZE : MAX_VIDEO_FILE_SIZE;
        if (!allowedTypes.includes(metadata.ContentType)) {
            throw AppError.badRequest(ErrorCodes.INVALID_FILE_TYPE, "Unsupported media type.");
        }
        if (!metadata.ETag || !Number.isSafeInteger(metadata.ContentLength) ||
            metadata.ContentLength < 1 || metadata.ContentLength > maxSize) {
            throw AppError.badRequest(ErrorCodes.VALIDATION_ERROR, "Invalid uploaded file size or metadata.");
        }
        if (isImage) {
            const object = await this.client.send(new client_s3_1.GetObjectCommand({ ...source, IfMatch: metadata.ETag }));
            const bytes = await object.Body.transformToByteArray();
            let processed;
            try {
                processed = await processRoomImage(Buffer.from(bytes));
            }
            catch {
                throw AppError.badRequest(ErrorCodes.INVALID_FILE_TYPE, "The uploaded image could not be decoded.");
            }
            const key = `${destination}.webp`;
            const [publicUrl, thumbnailUrl] = await Promise.all([
                this.uploadFile(key, processed.fullBuffer, processed.fullMimeType),
                this.uploadFile(`${destination}-thumb.webp`, processed.thumbnailBuffer, processed.thumbnailMimeType),
            ]);
            return { key, publicUrl, thumbnailUrl };
        }
        const key = `${destination}.${videoExtensions[metadata.ContentType]}`;
        await this.client.send(new client_s3_1.CopyObjectCommand({
            Bucket: this.bucket,
            Key: key,
            CopySource: `${this.uploadBucket}/${sourceKey.split("/").map(encodeURIComponent).join("/")}`,
            CopySourceIfMatch: metadata.ETag,
        }));
        return { key, publicUrl: this.getPublicUrl(key) };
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
            let key = keyOrUrl;
            if (/^https?:\/\//i.test(keyOrUrl)) {
                const base = `${this.getPublicBucketUrl()}/`;
                if (!keyOrUrl.startsWith(base)) return;
                key = decodeURIComponent(keyOrUrl.slice(base.length));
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
