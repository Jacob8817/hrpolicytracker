import { prisma } from "@/lib/db";

export const AUDIT_ACTIONS = {
  POLICY_CREATED: "POLICY_CREATED",
  POLICY_UPDATED: "POLICY_UPDATED",
  POLICY_ARCHIVED: "POLICY_ARCHIVED",
  VERSION_CREATED: "VERSION_CREATED",
  VERSION_UPDATED: "VERSION_UPDATED",
  VERSION_PUBLISHED: "VERSION_PUBLISHED",
  DOCUMENT_UPLOAD_INITIATED: "DOCUMENT_UPLOAD_INITIATED",
  DOCUMENT_UPLOAD_COMPLETED: "DOCUMENT_UPLOAD_COMPLETED",
  ACKNOWLEDGEMENT_RECORDED: "ACKNOWLEDGEMENT_RECORDED",
  REMINDER_SENT: "REMINDER_SENT",
};

export async function createAuditLog({
  actorUserId,
  actionType,
  entityType,
  entityId,
  metadata,
  tx = prisma,
}) {
  return tx.auditLog.create({
    data: {
      actorUserId: actorUserId || null,
      actionType,
      entityType,
      entityId,
      metadata: metadata || undefined,
    },
  });
}

export async function listAuditLogs(filters = {}) {
  const limit = Math.min(filters.limit || 100, 200);

  return prisma.auditLog.findMany({
    where: {
      ...(filters.actionType ? { actionType: filters.actionType } : {}),
      ...(filters.entityType ? { entityType: filters.entityType } : {}),
      ...(filters.entityId ? { entityId: filters.entityId } : {}),
      ...(filters.actorUserId ? { actorUserId: filters.actorUserId } : {}),
    },
    include: {
      actorUser: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          department: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
  });
}