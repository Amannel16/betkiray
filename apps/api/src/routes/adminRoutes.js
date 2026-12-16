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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController = __importStar(require("../controllers/adminController.js"));
const auth_js_1 = require("../middleware/auth.js");
const validate_js_1 = require("../middleware/validate.js");
const shared_1 = require("@yegnabet/shared");
const router = (0, express_1.Router)();
router.use(auth_js_1.authenticate, (0, auth_js_1.requireRole)(shared_1.AppRole.ADMIN));
router.get("/seo", async (req,res,next)=>{
    try {
        const row=await require("../db/prisma.js").prisma.seoPage.findUnique({where:{path:String(req.query.path)}});
        if(row) delete row.titleKey;
        res.json(row);
    } catch(e) {next(e);}
});
router.put("/seo", require("../services/discovery.js").save);
router.get("/stats", adminController.getPlatformStats);
router.get("/users", adminController.getUsers);
router.get("/rooms", adminController.getRooms);
router.patch("/users/:id/status", (0, validate_js_1.validate)({ body: shared_1.updateUserStatusSchema }), adminController.setUserStatus);
router.patch("/rooms/:id/status", (0, validate_js_1.validate)({ body: shared_1.updateRoomStatusSchema }), adminController.setRoomStatus);
router.post("/rooms/:id/telegram/repost", adminController.repostRoomToTelegram);
router.get("/rooms/:id/telegram/status", adminController.getRoomTelegramStatus);
router.get("/audit-logs", (0, validate_js_1.validate)({ query: shared_1.auditLogQuerySchema }), adminController.getAuditLogs);
exports.default = router;
