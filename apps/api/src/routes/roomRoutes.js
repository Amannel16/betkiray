"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const roomController = __importStar(require("../controllers/roomController.js"));
const auth_js_1 = require("../middleware/auth.js");
const validate_js_1 = require("../middleware/validate.js");
const shared_1 = require("@yegnabet/shared");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: shared_1.MAX_IMAGE_FILE_SIZE,
    },
    fileFilter: (_req, file, cb) => {
        if (shared_1.ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.INVALID_FILE_TYPE, `Invalid file format: ${file.mimetype}. Allowed types: JPEG, PNG, WebP.`));
        }
    },
});
const router = (0, express_1.Router)();
// Public routes (with optional auth so approved users see phone number)
router.get("/", (0, validate_js_1.validate)({ query: shared_1.roomQuerySchema }), roomController.getRooms);
router.get("/:id", auth_js_1.optionalAuth, roomController.getRoomById);
// Owner/Landlord routes
router.get("/owner/me", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), roomController.getOwnerRooms);
router.post("/", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), auth_js_1.requireApproved, (0, validate_js_1.validate)({ body: shared_1.createRoomSchema }), roomController.createRoom);
router.patch("/:id", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), (0, validate_js_1.validate)({ body: shared_1.updateRoomSchema }), roomController.updateRoom);
router.delete("/:id", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), roomController.deleteRoom);
router.patch("/:id/availability", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), roomController.setRoomAvailability);
// Room Images
router.post("/:id/images/direct", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), (0, validate_js_1.validate)({ body: shared_1.attachRoomImagesSchema }), roomController.attachDirectImages);
router.patch("/:id/video", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), (0, validate_js_1.validate)({ body: shared_1.attachRoomVideoSchema }), roomController.attachRoomVideo);
router.post("/:id/images", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), upload.array("images", 10), roomController.uploadRoomImages);
router.delete("/:id/images/:imageId", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), roomController.deleteRoomImage);
router.put("/:id/images/reorder", auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN), roomController.reorderRoomImages);
exports.default = router;
