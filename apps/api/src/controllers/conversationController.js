"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.markMessagesRead = exports.sendMessage = exports.getConversationMessages = exports.createConversation = exports.getMyConversations = void 0;
const conversationService_js_1 = require("../services/conversationService.js");
const shared_1 = require("@yegnabet/shared");
const getMyConversations = async (req, res, next) => {
    try {
        const list = await conversationService_js_1.conversationService.getUserConversations(req.user.id);
        res.status(200).json({
            success: true,
            data: list,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyConversations = getMyConversations;
const createConversation = async (req, res, next) => {
    try {
        const { roomId } = req.body;
        const conversation = await conversationService_js_1.conversationService.getOrCreateConversation(roomId, req.user.id);
        res.status(201).json({
            success: true,
            data: conversation,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createConversation = createConversation;
const getConversationMessages = async (req, res, next) => {
    try {
        const { cursor, limit } = req.query;
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const result = await conversationService_js_1.conversationService.getConversationMessages(req.params.id, req.user.id, cursor, limit ? Number(limit) : undefined, isAdmin);
        res.status(200).json({
            success: true,
            data: result.messages,
            conversation: result.conversation,
            nextCursor: result.nextCursor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getConversationMessages = getConversationMessages;
const sendMessage = async (req, res, next) => {
    try {
        const { content } = req.body;
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const message = await conversationService_js_1.conversationService.sendMessage(req.params.id, req.user.id, content, isAdmin);
        res.status(201).json({
            success: true,
            data: message,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.sendMessage = sendMessage;
const markMessagesRead = async (req, res, next) => {
    try {
        await conversationService_js_1.conversationService.markMessagesRead(req.params.id, req.user.id);
        res.status(200).json({
            success: true,
            message: "Messages marked as read.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.markMessagesRead = markMessagesRead;
