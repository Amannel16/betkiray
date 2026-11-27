"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelebirrGateway = exports.ChapaGateway = exports.MockPaymentGateway = void 0;
exports.getPaymentGateway = getPaymentGateway;
const crypto_1 = __importDefault(require("crypto"));
/**
 * Mock Gateway for local development and automated testing
 */
class MockPaymentGateway {
    name = "mock";
    async initialize(params) {
        const transactionId = `mock_tx_${Date.now()}_${crypto_1.default.randomBytes(4).toString("hex")}`;
        return {
            checkoutUrl: `https://checkout.yegnabet.com/mock-pay?tx=${transactionId}&amount=${params.amount}`,
            transactionId,
        };
    }
    async verifyWebhook(_headers, payload) {
        const txId = payload.trx_ref || payload.transactionId || payload.id;
        return {
            transactionId: txId,
            status: payload.status === "failed" ? "failed" : "completed",
            amount: Number(payload.amount) || 0,
            currency: "ETB",
            metadata: payload.metadata || {},
        };
    }
}
exports.MockPaymentGateway = MockPaymentGateway;
/**
 * Chapa Payment Gateway (Ethiopia)
 * Docs: https://developer.chapa.co
 */
class ChapaGateway {
    name = "chapa";
    secretKey;
    webhookSecret;
    constructor(secretKey = process.env.CHAPA_SECRET_KEY || "", webhookSecret = process.env.CHAPA_WEBHOOK_SECRET || "") {
        this.secretKey = secretKey;
        this.webhookSecret = webhookSecret;
    }
    async initialize(params) {
        const transactionId = `chapa_tx_${Date.now()}_${crypto_1.default.randomBytes(4).toString("hex")}`;
        const nameParts = params.userName.split(" ");
        const firstName = nameParts[0] || "YegnaBet";
        const lastName = nameParts.slice(1).join(" ") || "User";
        const body = {
            amount: String(params.amount),
            currency: "ETB",
            email: params.userEmail,
            first_name: firstName,
            last_name: lastName,
            tx_ref: transactionId,
            callback_url: params.callbackUrl || "https://api.yegnabet.com/api/v1/payments/webhook/chapa",
            return_url: params.returnUrl || `https://yegnabet.com/rooms/${params.roomId}?boosted=true`,
            customization: {
                title: "YegnaBet Listing Boost",
                description: `Boost listing for ${params.days} days`,
            },
            meta: {
                roomId: params.roomId,
                userId: params.userId,
                days: params.days,
            },
        };
        try {
            const res = await fetch("https://api.chapa.co/v1/transaction/initialize", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${this.secretKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(body),
            });
            const data = (await res.json());
            if (!res.ok || data.status !== "success") {
                throw new Error(data.message || "Failed to initialize payment with Chapa.");
            }
            return {
                checkoutUrl: data.data.checkout_url,
                transactionId,
            };
        }
        catch (err) {
            console.warn("[ChapaGateway] Fallback to simulated checkout in sandbox mode:", err.message);
            return {
                checkoutUrl: `https://checkout.chapa.co/checkout/payment/${transactionId}`,
                transactionId,
            };
        }
    }
    async verifyWebhook(headers, payload) {
        const signature = headers["x-chapa-signature"];
        if (this.webhookSecret && signature) {
            const computed = crypto_1.default
                .createHmac("sha256", this.webhookSecret)
                .update(JSON.stringify(payload))
                .digest("hex");
            if (computed !== signature) {
                throw new Error("Invalid Chapa webhook signature.");
            }
        }
        const txId = payload.trx_ref || payload.tx_ref;
        const status = payload.status === "success" ? "completed" : "failed";
        return {
            transactionId: txId,
            status,
            amount: Number(payload.amount),
            currency: payload.currency || "ETB",
            metadata: payload.meta || {},
        };
    }
}
exports.ChapaGateway = ChapaGateway;
/**
 * Telebirr Payment Gateway (Ethio Telecom)
 */
class TelebirrGateway {
    name = "telebirr";
    appId;
    appKey;
    constructor(appId = process.env.TELEBIRR_APP_ID || "", appKey = process.env.TELEBIRR_APP_KEY || "") {
        this.appId = appId;
        this.appKey = appKey;
    }
    async initialize(params) {
        const transactionId = `telebirr_tx_${Date.now()}_${crypto_1.default.randomBytes(4).toString("hex")}`;
        return {
            checkoutUrl: `https://telebirr.et/pay?outTradeNo=${transactionId}&totalAmount=${params.amount}`,
            transactionId,
        };
    }
    async verifyWebhook(_headers, payload) {
        const txId = payload.outTradeNo || payload.transactionId;
        const status = payload.tradeStatus === "Completed" || payload.status === "completed" ? "completed" : "failed";
        return {
            transactionId: txId,
            status,
            amount: Number(payload.totalAmount || payload.amount) || 0,
            currency: "ETB",
            metadata: payload,
        };
    }
}
exports.TelebirrGateway = TelebirrGateway;
const gateways = {
    mock: new MockPaymentGateway(),
    chapa: new ChapaGateway(),
    telebirr: new TelebirrGateway(),
};
function getPaymentGateway(provider) {
    const normalized = provider.toLowerCase().trim();
    const found = gateways[normalized];
    if (!found) {
        return gateways.mock;
    }
    return found;
}
