"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authRoutes_js_1 = __importDefault(require("./authRoutes.js"));
const userRoutes_js_1 = __importDefault(require("./userRoutes.js"));
const roomRoutes_js_1 = __importDefault(require("./roomRoutes.js"));
const favoriteRoutes_js_1 = __importDefault(require("./favoriteRoutes.js"));
const adminRoutes_js_1 = __importDefault(require("./adminRoutes.js"));
const conversationRoutes_js_1 = __importDefault(require("./conversationRoutes.js"));
const viewingRoutes_js_1 = __importDefault(require("./viewingRoutes.js"));
const reportRoutes_js_1 = __importDefault(require("./reportRoutes.js"));
const boostRoutes_js_1 = __importDefault(require("./boostRoutes.js"));
const notificationRoutes_js_1 = __importDefault(require("./notificationRoutes.js"));
const paymentRoutes_js_1 = __importDefault(require("./paymentRoutes.js"));
const roommates_routes_js_1 = __importDefault(require("../modules/roommates/roommates.routes.js"));
const uploadRoutes_js_1 = __importDefault(require("./uploadRoutes.js"));
const apiV1 = (0, express_1.Router)();
apiV1.get("/discovery", async (_req,res,next)=>{
    try {
        const snapshot = await require("../services/discovery.js").inventory(require("../db/prisma.js").prisma);
        res.set({"X-Robots-Tag":"noindex","Cache-Control":"no-store"}).json(snapshot);
    } catch(e) { next(e); }
});
apiV1.use("/auth", authRoutes_js_1.default);
apiV1.use("/users", userRoutes_js_1.default);
apiV1.use("/rooms", roomRoutes_js_1.default);
apiV1.use("/favorites", favoriteRoutes_js_1.default);
apiV1.use("/conversations", conversationRoutes_js_1.default);
apiV1.use("/viewing-requests", viewingRoutes_js_1.default);
apiV1.use("/reports", reportRoutes_js_1.default);
apiV1.use("/boosts", boostRoutes_js_1.default);
apiV1.use("/notifications", notificationRoutes_js_1.default);
apiV1.use("/payments", paymentRoutes_js_1.default);
apiV1.use("/roommates", roommates_routes_js_1.default);
apiV1.use("/uploads", uploadRoutes_js_1.default);
apiV1.use("/admin", adminRoutes_js_1.default);
exports.default = apiV1;
