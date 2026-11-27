"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportRepository = exports.ReportRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
class ReportRepository {
    async create(data) {
        return prisma_js_1.prisma.report.create({
            data: {
                reporterId: data.reporterId,
                roomId: data.roomId,
                reason: data.reason,
                details: data.details ?? null,
            },
            include: {
                room: { select: { id: true, title: true, ownerId: true } },
            },
        });
    }
    async findReports(query) {
        const { status, roomId, cursor, limit = 50 } = query;
        const where = {
            ...(status ? { status } : {}),
            ...(roomId ? { roomId } : {}),
        };
        const reports = await prisma_js_1.prisma.report.findMany({
            where,
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "desc" },
            include: {
                reporter: { select: { id: true, name: true, email: true } },
                room: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                        city: true,
                        area: true,
                        status: true,
                        owner: { select: { id: true, name: true, phone: true } },
                    },
                },
            },
        });
        let nextCursor = null;
        if (reports.length > limit) {
            const nextItem = reports.pop();
            nextCursor = nextItem?.id ?? null;
        }
        return {
            items: reports,
            nextCursor,
        };
    }
    async findById(id) {
        return prisma_js_1.prisma.report.findUnique({
            where: { id },
            include: {
                reporter: { select: { id: true, name: true, email: true } },
                room: { select: { id: true, title: true, ownerId: true } },
            },
        });
    }
    async update(id, data) {
        return prisma_js_1.prisma.report.update({
            where: { id },
            data: {
                status: data.status,
                adminNotes: data.adminNotes ?? null,
            },
        });
    }
}
exports.ReportRepository = ReportRepository;
exports.reportRepository = new ReportRepository();
