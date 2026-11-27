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
        (0, node_test_1.it)("should generate a valid presigned PUT URL with correct TTL and public URL", async () => {
            const key = "rooms/user-123/test-image.jpg";
            const contentType = "image/jpeg";
            const res = await storageService_js_1.storageService.getPresignedUploadUrl(key, contentType, 300);
            strict_1.default.ok(res.uploadUrl, "Expected uploadUrl to be generated");
            strict_1.default.ok(res.publicUrl, "Expected publicUrl to be generated");
            strict_1.default.equal(res.key, key);
            strict_1.default.ok(res.uploadUrl.includes("X-Amz-Signature") || res.uploadUrl.includes("Signature"));
        });
    });
});
