"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const strict_1 = __importDefault(require("node:assert/strict"));
const shared_1 = require("@yegnabet/shared");
const storageService_js_1 = require("../src/storage/storageService.js");
(0, node_test_1.describe)("Direct Cloudflare R2 Upload & Media Limits", () => {
    (0, node_test_1.describe)("Presigned URL Schema Validation", () => {
        (0, node_test_1.it)("should allow a valid image under 5MB (e.g., 4MB JPEG)", () => {
            const result = shared_1.presignedUrlRequestSchema.safeParse({
                fileName: "living-room.jpg",
                fileType: "image",
                contentType: "image/jpeg",
                fileSize: 4 * 1024 * 1024,
                folder: "rooms",
            });
            strict_1.default.equal(result.success, true);
        });
        (0, node_test_1.it)("should reject an image that exceeds 5MB (e.g., 6MB PNG)", () => {
            const result = shared_1.presignedUrlRequestSchema.safeParse({
                fileName: "large-photo.png",
                fileType: "image",
                contentType: "image/png",
                fileSize: 6 * 1024 * 1024,
                folder: "rooms",
            });
            strict_1.default.equal(result.success, false);
            if (!result.success) {
                const issues = result.error.issues;
                strict_1.default.ok(issues.some((i) => i.message.includes("5MB")), "Expected error message indicating 5MB limit");
            }
        });
        (0, node_test_1.it)("should reject an invalid image MIME type (e.g., image/gif or application/pdf)", () => {
            const result = shared_1.presignedUrlRequestSchema.safeParse({
                fileName: "animated.gif",
                fileType: "image",
                contentType: "image/gif",
                fileSize: 1024 * 1024,
                folder: "rooms",
            });
            strict_1.default.equal(result.success, false);
            if (!result.success) {
                strict_1.default.ok(result.error.issues.some((i) => i.path.includes("contentType")));
            }
        });
        (0, node_test_1.it)("should allow a valid video under 200MB (e.g., 50MB MP4)", () => {
            const result = shared_1.presignedUrlRequestSchema.safeParse({
                fileName: "room-tour.mp4",
                fileType: "video",
                contentType: "video/mp4",
                fileSize: 50 * 1024 * 1024,
                folder: "rooms",
            });
            strict_1.default.equal(result.success, true);
        });
        (0, node_test_1.it)("should reject a video that exceeds 200MB (e.g., 250MB MP4)", () => {
            const result = shared_1.presignedUrlRequestSchema.safeParse({
                fileName: "heavy-video.mp4",
                fileType: "video",
                contentType: "video/mp4",
                fileSize: 250 * 1024 * 1024,
                folder: "rooms",
            });
            strict_1.default.equal(result.success, false);
            if (!result.success) {
                const issues = result.error.issues;
                strict_1.default.ok(issues.some((i) => i.message.includes("200MB")), "Expected error message indicating 200MB limit");
            }
        });
        (0, node_test_1.it)("should reject an unsupported video MIME type (e.g., video/avi)", () => {
            const result = shared_1.presignedUrlRequestSchema.safeParse({
                fileName: "clip.avi",
                fileType: "video",
                contentType: "video/avi",
                fileSize: 10 * 1024 * 1024,
                folder: "rooms",
            });
            strict_1.default.equal(result.success, false);
        });
    });
    (0, node_test_1.describe)("Presigned URL Storage Service Generator", () => {
        (0, node_test_1.it)("signs the upload length and type for the private bucket", async () => {
            const service = storageService_js_1.storageService;
            const key = "rooms/user-123/image/4fbc3e68-2718-43ef-abaa-0de01d33e52f";
            const url = new URL(await service.getPresignedUploadUrl(key, "image/jpeg", 1234, 300));
            strict_1.default.ok(url.pathname.endsWith(`/${key}`));
            strict_1.default.ok(url.hostname.startsWith(`${service.uploadBucket}.`) || url.pathname.includes(`/${service.uploadBucket}/`));
            strict_1.default.equal(url.searchParams.get("X-Amz-Expires"), "300");
            strict_1.default.ok(url.searchParams.has("X-Amz-Signature"));
            const signedHeaders = url.searchParams.get("X-Amz-SignedHeaders").split(";");
            strict_1.default.ok(signedHeaders.includes("content-length"));
            strict_1.default.ok(signedHeaders.includes("content-type"));
            strict_1.default.equal(url.href.includes("x-amz-checksum-crc32"), false, "Presigned URL must not embed SDK default CRC32 checksum");
        });
    });

    (0, node_test_1.it)("publishes processed images and thumbnails without EXIF", async (t) => {
        const sharp = require("sharp");
        const original = await sharp({
            create: { width: 32, height: 24, channels: 3, background: "red" },
        }).jpeg().withExif({ IFD0: { Artist: "Test photographer" } }).toBuffer();
        strict_1.default.ok((await sharp(original).metadata()).exif);

        const service = new storageService_js_1.StorageService();
        const uploadId = "4fbc3e68-2718-43ef-abaa-0de01d33e52f";
        const uploads = [];
        t.mock.method(service.client, "send", async (command) => {
            switch (command.constructor.name) {
                case "HeadObjectCommand":
                    strict_1.default.equal(command.input.Bucket, service.uploadBucket);
                    strict_1.default.equal(command.input.Key, `rooms/user-123/image/${uploadId}`);
                    return { ContentType: "image/jpeg", ContentLength: original.length, ETag: '"etag"' };
                case "GetObjectCommand":
                    strict_1.default.equal(command.input.IfMatch, '"etag"');
                    return { Body: { transformToByteArray: async () => original } };
                case "PutObjectCommand":
                    strict_1.default.equal(command.input.Bucket, service.bucket);
                    uploads.push(command.input);
                    return {};
                default:
                    throw new Error(`Unexpected command: ${command.constructor.name}`);
            }
        });
        const result = await service.finalizeUpload("user-123", { folder: "rooms", fileType: "image", uploadId });
        strict_1.default.equal(result.publicUrl, service.getPublicUrl(`rooms/user-123/${uploadId}.webp`));
        strict_1.default.equal(result.thumbnailUrl, service.getPublicUrl(`rooms/user-123/${uploadId}-thumb.webp`));
        strict_1.default.equal(uploads.length, 2);
        for (const upload of uploads) {
            const metadata = await sharp(upload.Body).metadata();
            strict_1.default.equal(metadata.format, "webp");
            strict_1.default.equal(metadata.exif, undefined);
        }
    });

    (0, node_test_1.it)("rejects oversized objects before reading or publishing them", async (t) => {
        const service = new storageService_js_1.StorageService();
        const send = t.mock.method(service.client, "send", async () => ({
            ContentType: "video/mp4",
            ContentLength: shared_1.MAX_VIDEO_FILE_SIZE + 1,
            ETag: '"etag"',
        }));
        await strict_1.default.rejects(service.finalizeUpload("user-123", {
            folder: "rooms",
            fileType: "video",
            uploadId: "4fbc3e68-2718-43ef-abaa-0de01d33e52f",
        }), /Invalid uploaded file size or metadata/);
        strict_1.default.equal(send.mock.callCount(), 1);
    });

    (0, node_test_1.it)("copies verified videos directly from the private bucket", async (t) => {
        const service = new storageService_js_1.StorageService();
        const uploadId = "4fbc3e68-2718-43ef-abaa-0de01d33e52f";
        const send = t.mock.method(service.client, "send", async (command) => {
            if (command.constructor.name === "HeadObjectCommand") {
                return { ContentType: "video/mp4", ContentLength: 1024, ETag: '"video-etag"' };
            }
            strict_1.default.equal(command.constructor.name, "CopyObjectCommand");
            strict_1.default.deepEqual(command.input, {
                Bucket: service.bucket,
                Key: `rooms/user-123/${uploadId}.mp4`,
                CopySource: `${service.uploadBucket}/rooms/user-123/video/${uploadId}`,
                CopySourceIfMatch: '"video-etag"',
            });
            return {};
        });
        const result = await service.finalizeUpload("user-123", { folder: "rooms", fileType: "video", uploadId });
        strict_1.default.equal(result.publicUrl, service.getPublicUrl(`rooms/user-123/${uploadId}.mp4`));
        strict_1.default.equal(send.mock.callCount(), 2);
    });

    (0, node_test_1.it)("uses the configured CDN base independently of path-style signing", () => {
        const { env } = require("../src/config/env.js");
        const previousBase = env.S3_PUBLIC_BUCKET_URL;
        const previousPathStyle = env.S3_FORCE_PATH_STYLE;
        try {
            env.S3_PUBLIC_BUCKET_URL = "https://media.example.com/";
            env.S3_FORCE_PATH_STYLE = true;
            const service = new storageService_js_1.StorageService();
            strict_1.default.equal(service.getPublicUrl("rooms/my photo.webp"), "https://media.example.com/rooms/my%20photo.webp");
        }
        finally {
            env.S3_PUBLIC_BUCKET_URL = previousBase;
            env.S3_FORCE_PATH_STYLE = previousPathStyle;
        }
    });
});
