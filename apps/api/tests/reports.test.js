"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const reportService_js_1 = require("../src/services/reportService.js");
const reportRepository_js_1 = require("../src/repositories/reportRepository.js");
const roomRepository_js_1 = require("../src/repositories/roomRepository.js");
const auditRepository_js_1 = require("../src/repositories/auditRepository.js");
const shared_1 = require("@yegnabet/shared");
(0, node_test_1.describe)("ReportService", () => {
    let reportService;
    (0, node_test_1.beforeEach)(() => {
        reportService = new reportService_js_1.ReportService();
    });
    (0, node_test_1.describe)("createReport", () => {
        (0, node_test_1.it)("should allow renter to report a listing", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-bad",
                ownerId: "owner-other",
            });
            let createdReportData = null;
            reportRepository_js_1.reportRepository.create = async (data) => {
                createdReportData = data;
                return {
                    id: "rep-1",
                    ...data,
                    status: "pending",
                };
            };
            const result = await reportService.createReport("renter-1", {
                roomId: "room-bad",
                reason: "Scam or fraud",
                details: "Owner asked for deposit outside platform",
            });
            node_assert_1.default.strictEqual(result.id, "rep-1");
            node_assert_1.default.strictEqual(createdReportData.roomId, "room-bad");
            node_assert_1.default.strictEqual(createdReportData.reason, "Scam or fraud");
        });
        (0, node_test_1.it)("should forbid user from reporting their own room listing", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-self",
                ownerId: "user-1",
            });
            await node_assert_1.default.rejects(async () => {
                await reportService.createReport("user-1", {
                    roomId: "room-self",
                    reason: "test",
                });
            }, {
                name: "AppError",
                message: /cannot report your own/i,
            });
        });
    });
    (0, node_test_1.describe)("updateReport", () => {
        (0, node_test_1.it)("should update report status and log admin audit action", async () => {
            reportRepository_js_1.reportRepository.findById = async () => ({
                id: "rep-1",
                status: shared_1.ReportStatus.PENDING,
            });
            let updatedData = null;
            reportRepository_js_1.reportRepository.update = async (id, data) => {
                updatedData = data;
                return { id, ...data };
            };
            let auditLogAction = "";
            auditRepository_js_1.auditRepository.createLog = async (data) => {
                auditLogAction = data.action;
            };
            const updated = await reportService.updateReport("rep-1", "admin-1", {
                status: shared_1.ReportStatus.REVIEWED,
                adminNotes: "Contacted owner for verification",
            });
            node_assert_1.default.strictEqual(updated.status, shared_1.ReportStatus.REVIEWED);
            node_assert_1.default.strictEqual(updatedData.status, shared_1.ReportStatus.REVIEWED);
            node_assert_1.default.strictEqual(auditLogAction, "REPORT_STATUS_REVIEWED");
        });
    });
});
