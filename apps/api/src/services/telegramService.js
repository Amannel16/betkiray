"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.telegramService = exports.TelegramService = void 0;
exports.escapeHtml = escapeHtml;
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
const prisma_js_1 = require("../db/prisma.js");
const telegramPostRepository_js_1 = require("../repositories/telegramPostRepository.js");
const shared_1 = require("@yegnabet/shared");
function escapeHtml(s) {
    return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
class TelegramService {
    get baseUrl() {
        return `https://api.telegram.org/bot${env_js_1.env.TELEGRAM_BOT_TOKEN}`;
    }
    isConfigured() {
        return Boolean(env_js_1.env.TELEGRAM_BOT_TOKEN &&
            env_js_1.env.TELEGRAM_BOT_TOKEN !== "mock_telegram_bot_token" &&
            env_js_1.env.TELEGRAM_CHANNEL_ID);
    }
    async callApi(method, body) {
        const url = `${this.baseUrl}/${method}`;
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        const data = (await response.json());
        if (!data.ok) {
            const errorMsg = data.description || `Telegram API error: HTTP ${response.status}`;
            logger_js_1.logger.error({ method, error: data }, "Telegram Bot API call failed");
            throw new Error(`Telegram ${method} failed: ${errorMsg}`);
        }
        return data.result;
    }
    formatCaption(room, owner) {
        const facilities = (room.facilities ?? [])
            .slice(0, 8)
            .map((f) => `#${f.replace(/\s+/g, "")}`)
            .join(" ");
        const ownerLine = owner?.name || owner?.phone
            ? `\n👤 <b>${escapeHtml(owner?.name ?? "Owner")}</b>` +
                (owner?.phone ? ` • 📞 ${escapeHtml(owner.phone)}` : "")
            : "";
        return (`🏠 <b>${escapeHtml(room.title)}</b>\n` +
            `📍 ${escapeHtml(room.area)}, ${escapeHtml(room.city)}\n` +
            `💵 <b>${Number(room.price).toLocaleString()} Birr</b>/month\n` +
            `📐 ${room.size} sqm • 🛏 ${room.roomsCount} rooms • 🛁 ${room.bathrooms} baths\n\n` +
            `${escapeHtml(room.shortDescription || room.description || "")}` +
            `${ownerLine}\n\n` +
            (facilities ? `${facilities}\n` : ""));
    }
    createInlineKeyboard(roomId, owner) {
        const detailsUrl = `${env_js_1.env.SITE_URL}/rooms/${roomId}`;
        const keyboard = [
            [{ text: "🔎 View Room Details", url: detailsUrl }],
        ];
        if (owner?.phone) {
            // Telegram requires http/https/tg URLs. Linking to room page with #call or contact anchor
            keyboard.push([
                { text: `📞 Contact ${owner.name ?? "Owner"}`, url: `${detailsUrl}#contact` },
            ]);
        }
        return { inline_keyboard: keyboard };
    }
    async postRoom(roomId) {
        const room = await prisma_js_1.prisma.room.findUnique({
            where: { id: roomId },
            include: {
                owner: { select: { id: true, name: true, phone: true } },
                images: {
                    orderBy: { displayOrder: "asc" },
                    take: 10,
                },
            },
        });
        if (!room || room.deletedAt) {
            throw new Error(`Room ${roomId} not found or deleted.`);
        }
        if (room.status !== shared_1.ApprovalStatus.APPROVED) {
            logger_js_1.logger.info({ roomId, status: room.status }, "Skipping Telegram post: Room is not approved.");
            return { success: false, messageIds: [] };
        }
        // Upsert tracking record
        let postRecord = await telegramPostRepository_js_1.telegramPostRepository.findByRoomId(roomId);
        if (!postRecord) {
            postRecord = await telegramPostRepository_js_1.telegramPostRepository.create({
                roomId,
                channelId: env_js_1.env.TELEGRAM_CHANNEL_ID,
            });
        }
        if (!this.isConfigured()) {
            logger_js_1.logger.warn({ roomId, tokenConfigured: Boolean(env_js_1.env.TELEGRAM_BOT_TOKEN) }, "Telegram bot token not configured or in mock mode. Simulating post.");
            const simulatedIds = [Math.floor(Math.random() * 100000) + 1];
            await telegramPostRepository_js_1.telegramPostRepository.updateSuccess(postRecord.id, simulatedIds);
            return { success: true, messageIds: simulatedIds };
        }
        const caption = this.formatCaption(room, room.owner);
        const inlineKeyboard = this.createInlineKeyboard(room.id, room.owner);
        const channelId = env_js_1.env.TELEGRAM_CHANNEL_ID;
        const messageIds = [];
        try {
            const images = room.images ?? [];
            if (images.length > 1) {
                // Multiple images: sendMediaGroup (first gets caption)
                const media = images.map((img, i) => ({
                    type: "photo",
                    media: img.url,
                    ...(i === 0 ? { caption, parse_mode: "HTML" } : {}),
                }));
                const groupResult = await this.callApi("sendMediaGroup", {
                    chat_id: channelId,
                    media,
                });
                if (Array.isArray(groupResult)) {
                    for (const msg of groupResult) {
                        if (msg.message_id)
                            messageIds.push(msg.message_id);
                    }
                }
                // Follow-up message with inline keyboard action buttons
                const buttonMsg = await this.callApi("sendMessage", {
                    chat_id: channelId,
                    text: `👉 <b>More info & contact</b>\n${escapeHtml(room.title)}`,
                    parse_mode: "HTML",
                    reply_markup: inlineKeyboard,
                });
                if (buttonMsg?.message_id) {
                    messageIds.push(buttonMsg.message_id);
                }
            }
            else if (images.length === 1) {
                // Single image: sendPhoto with caption and keyboard
                const photoMsg = await this.callApi("sendPhoto", {
                    chat_id: channelId,
                    photo: images[0].url,
                    caption,
                    parse_mode: "HTML",
                    reply_markup: inlineKeyboard,
                });
                if (photoMsg?.message_id) {
                    messageIds.push(photoMsg.message_id);
                }
            }
            else {
                // Zero images: sendMessage text with caption and keyboard
                const textMsg = await this.callApi("sendMessage", {
                    chat_id: channelId,
                    text: caption,
                    parse_mode: "HTML",
                    reply_markup: inlineKeyboard,
                });
                if (textMsg?.message_id) {
                    messageIds.push(textMsg.message_id);
                }
            }
            await telegramPostRepository_js_1.telegramPostRepository.updateSuccess(postRecord.id, messageIds);
            logger_js_1.logger.info({ roomId, messageIds }, "Listing successfully broadcast to Telegram channel.");
            return { success: true, messageIds };
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            const attempts = (postRecord.attempts || 0) + 1;
            await telegramPostRepository_js_1.telegramPostRepository.updateFailure(postRecord.id, errorMsg, attempts);
            logger_js_1.logger.error({ roomId, attempts, err }, "Failed to post room listing to Telegram.");
            throw err;
        }
    }
    async editRoomPost(roomId) {
        const postRecord = await telegramPostRepository_js_1.telegramPostRepository.findByRoomId(roomId);
        if (!postRecord || !postRecord.messageIds || postRecord.messageIds.length === 0) {
            return false;
        }
        if (!this.isConfigured()) {
            logger_js_1.logger.info({ roomId }, "Simulating Telegram post edit (not configured).");
            return true;
        }
        const room = await prisma_js_1.prisma.room.findUnique({
            where: { id: roomId },
            include: {
                owner: { select: { name: true, phone: true } },
                images: { orderBy: { displayOrder: "asc" }, take: 1 },
            },
        });
        if (!room)
            return false;
        const caption = this.formatCaption(room, room.owner);
        const channelId = postRecord.channelId;
        const firstMessageId = postRecord.messageIds[0];
        try {
            if (room.images && room.images.length > 0) {
                await this.callApi("editMessageCaption", {
                    chat_id: channelId,
                    message_id: firstMessageId,
                    caption,
                    parse_mode: "HTML",
                });
            }
            else {
                await this.callApi("editMessageText", {
                    chat_id: channelId,
                    message_id: firstMessageId,
                    text: caption,
                    parse_mode: "HTML",
                });
            }
            logger_js_1.logger.info({ roomId, firstMessageId }, "Telegram message caption updated.");
            return true;
        }
        catch (err) {
            logger_js_1.logger.warn({ roomId, err }, "Could not edit existing Telegram post.");
            return false;
        }
    }
    async deleteRoomPost(roomId) {
        const postRecord = await telegramPostRepository_js_1.telegramPostRepository.findByRoomId(roomId);
        if (!postRecord || !postRecord.messageIds || postRecord.messageIds.length === 0) {
            return false;
        }
        if (!this.isConfigured()) {
            logger_js_1.logger.info({ roomId }, "Simulating Telegram post deletion (not configured).");
            return true;
        }
        const channelId = postRecord.channelId;
        let anyDeleted = false;
        for (const msgId of postRecord.messageIds) {
            try {
                await this.callApi("deleteMessage", {
                    chat_id: channelId,
                    message_id: msgId,
                });
                anyDeleted = true;
            }
            catch (err) {
                logger_js_1.logger.warn({ roomId, msgId, err }, "Failed to delete specific Telegram message.");
            }
        }
        return anyDeleted;
    }
}
exports.TelegramService = TelegramService;
exports.telegramService = new TelegramService();
