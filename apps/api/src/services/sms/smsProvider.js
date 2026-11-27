"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwilioSmsProvider = exports.AfricasTalkingSmsProvider = exports.MockSmsProvider = void 0;
exports.getSmsProvider = getSmsProvider;
exports.setSmsProvider = setSmsProvider;
class MockSmsProvider {
    name = "mock";
    sentMessages = [];
    async sendSms(to, message) {
        this.sentMessages.push({ to, message, timestamp: new Date() });
        console.log(`[MockSmsProvider] Sent SMS to ${to}: "${message}"`);
        return true;
    }
    clear() {
        this.sentMessages = [];
    }
}
exports.MockSmsProvider = MockSmsProvider;
class AfricasTalkingSmsProvider {
    name = "africas_talking";
    apiKey;
    username;
    senderId;
    constructor(apiKey, username, senderId) {
        this.apiKey = apiKey;
        this.username = username;
        this.senderId = senderId;
    }
    async sendSms(to, message) {
        try {
            const body = new URLSearchParams({
                username: this.username,
                to,
                message,
                ...(this.senderId ? { from: this.senderId } : {}),
            });
            const res = await fetch("https://api.africastalking.com/version1/messaging", {
                method: "POST",
                headers: {
                    apiKey: this.apiKey,
                    Accept: "application/json",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: body.toString(),
            });
            if (!res.ok) {
                console.error(`[AfricasTalking] HTTP ${res.status}:`, await res.text());
                return false;
            }
            return true;
        }
        catch (err) {
            console.error("[AfricasTalking] SMS send error:", err.message);
            return false;
        }
    }
}
exports.AfricasTalkingSmsProvider = AfricasTalkingSmsProvider;
class TwilioSmsProvider {
    name = "twilio";
    accountSid;
    authToken;
    fromNumber;
    constructor(accountSid, authToken, fromNumber) {
        this.accountSid = accountSid;
        this.authToken = authToken;
        this.fromNumber = fromNumber;
    }
    async sendSms(to, message) {
        try {
            const url = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;
            const body = new URLSearchParams({
                To: to,
                From: this.fromNumber,
                Body: message,
            });
            const auth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64");
            const res = await fetch(url, {
                method: "POST",
                headers: {
                    Authorization: `Basic ${auth}`,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: body.toString(),
            });
            return res.ok;
        }
        catch (err) {
            console.error("[Twilio] SMS send error:", err.message);
            return false;
        }
    }
}
exports.TwilioSmsProvider = TwilioSmsProvider;
let activeProvider = new MockSmsProvider();
function getSmsProvider() {
    return activeProvider;
}
function setSmsProvider(provider) {
    activeProvider = provider;
}
