"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditRepository = exports.AuditRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
const client_1 = require("@prisma/client");
class AuditRepository {
    async createLog(data) {
        return prisma_js_1.prisma.auditLog.create({
            data: {
                adminId: data.adminId,
                action: data.action,
                entityType: data.entityType,
                entityId: data.entityId,
                oldValues: data.oldValues ?? client_1.Prisma.JsonNull,
                newValues: data.newValues ?? client_1.Prisma.JsonNull,
                ipAddress: data.ipAddress ?? null,
                userAgent: data.userAgent ?? null,
            },
        });
    }
    async findLogs(query) {
        const { adminId, entityType, entityId, limit = 50, cursor } = query;
        const where = {
            ...(adminId ? { adminId } : {}),
            ...(entityType ? { entityType } : {}),
            ...(entityId ? { entityId } : {}),
        };
        const logs = await prisma_js_1.prisma.auditLog.findMany({
            where,
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "desc" },
            include: {
                admin: {
                    select: { id: true, name: true, email: true },
                },
            },
        });
        let nextCursor = null;
        if (logs.length > limit) {
            const nextItem = logs.pop();
            nextCursor = nextItem?.id ?? null;
        }
        return { items: logs, nextCursor };
    }
}
exports.AuditRepository = AuditRepository;
exports.auditRepository = new AuditRepository();
