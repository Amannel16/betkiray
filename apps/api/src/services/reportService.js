"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportService = exports.ReportService = void 0;
const reportRepository_js_1 = require("../repositories/reportRepository.js");
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const auditRepository_js_1 = require("../repositories/auditRepository.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
class ReportService {
    async createReport(reporterId, dto) {
        const room = await roomRepository_js_1.roomRepository.findById(dto.roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId === reporterId) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "You cannot report your own room listing.");
        }
        return reportRepository_js_1.reportRepository.create({
            reporterId,
            roomId: dto.roomId,
            reason: dto.reason,
            details: dto.details,
        });
    }
    async getReports(query) {
        return reportRepository_js_1.reportRepository.findReports(query);
    }
    async updateReport(id, adminId, dto, reqMeta) {
        const report = await reportRepository_js_1.reportRepository.findById(id);
        if (!report) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "Report not found.");
        }
        const updated = await reportRepository_js_1.reportRepository.update(id, dto);
        // Audit log
        await auditRepository_js_1.auditRepository.createLog({
            adminId,
            action: `REPORT_STATUS_${dto.status.toUpperCase()}`,
            entityType: "REPORT",
            entityId: id,
            oldValues: { status: report.status },
            newValues: { status: dto.status, adminNotes: dto.adminNotes },
            ipAddress: reqMeta?.ipAddress,
            userAgent: reqMeta?.userAgent,
        });
        return updated;
    }
}
exports.ReportService = ReportService;
exports.reportService = new ReportService();
