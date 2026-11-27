"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateViewingStatus = exports.createViewingRequest = exports.getMyViewingRequests = void 0;
const viewingService_js_1 = require("../services/viewingService.js");
const shared_1 = require("@yegnabet/shared");
const getMyViewingRequests = async (req, res, next) => {
    try {
        const list = await viewingService_js_1.viewingService.getMyRequests(req.user.id, req.user.roles);
        res.status(200).json({
            success: true,
            data: list,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyViewingRequests = getMyViewingRequests;
const createViewingRequest = async (req, res, next) => {
    try {
        const viewing = await viewingService_js_1.viewingService.createRequest(req.user.id, req.body);
        res.status(201).json({
            success: true,
            data: viewing,
            message: "Viewing request submitted successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createViewingRequest = createViewingRequest;
const updateViewingStatus = async (req, res, next) => {
    try {
        const isAdmin = req.user.roles.includes(shared_1.AppRole.ADMIN);
        const updated = await viewingService_js_1.viewingService.updateStatus(req.params.id, req.user.id, req.body.status, isAdmin);
        res.status(200).json({
            success: true,
            data: updated,
            message: `Viewing request updated to ${req.body.status}.`,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateViewingStatus = updateViewingStatus;
