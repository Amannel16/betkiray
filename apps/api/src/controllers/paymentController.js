"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyTransactions = exports.handleWebhook = exports.createBoostCheckout = void 0;
const paymentService_js_1 = require("../services/payment/paymentService.js");
const zod_1 = require("zod");
const checkoutSchema = zod_1.z.object({
    roomId: zod_1.z.string().uuid("Invalid room ID"),
    days: zod_1.z.number().int().min(1).max(90).default(3),
    provider: zod_1.z.enum(["chapa", "telebirr", "mock"]).default("chapa"),
});
const createBoostCheckout = async (req, res, next) => {
    try {
        const { roomId, days, provider } = checkoutSchema.parse(req.body);
        const result = await paymentService_js_1.paymentService.createBoostCheckout({
            userId: req.user.id,
            roomId,
            days,
            provider,
            userEmail: req.user.email,
            userName: req.user.name,
        });
        res.status(200).json({
            success: true,
            message: "Boost checkout initialized successfully.",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createBoostCheckout = createBoostCheckout;
const handleWebhook = async (req, res, next) => {
    try {
        const provider = req.params.provider;
        const result = await paymentService_js_1.paymentService.processWebhook(provider, req.headers, req.body);
        res.status(200).json(result);
    }
    catch (error) {
        next(error);
    }
};
exports.handleWebhook = handleWebhook;
const getMyTransactions = async (req, res, next) => {
    try {
        const transactions = await paymentService_js_1.paymentService.getUserTransactions(req.user.id);
        res.status(200).json({
            success: true,
            data: transactions,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyTransactions = getMyTransactions;
