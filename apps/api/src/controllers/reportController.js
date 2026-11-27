"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateReport = exports.getReports = exports.createReport = void 0;
const reportService_js_1 = require("../services/reportService.js");
const createReport = async (req, res, next) => {
    try {
        const report = await reportService_js_1.reportService.createReport(req.user.id, req.body);
        res.status(201).json({
            success: true,
            data: report,
            message: "Listing reported successfully. Our moderation team will review it.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createReport = createReport;
const getReports = async (req, res, next) => {
    try {
        const result = await reportService_js_1.reportService.getReports(req.query);
        res.status(200).json({
            success: true,
            data: result.items,
            nextCursor: result.nextCursor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getReports = getReports;
const updateReport = async (req, res, next) => {
    try {
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers["user-agent"] || null;
        const updated = await reportService_js_1.reportService.updateReport(req.params.id, req.user.id, req.body, { ipAddress, userAgent });
        res.status(200).json({
            success: true,
            data: updated,
            message: "Report status updated.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateReport = updateReport;
