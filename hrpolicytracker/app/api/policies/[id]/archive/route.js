import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { ApiError, withApiHandler, jsonData } from "@/lib/api";
import { POLICY_MANAGEMENT_ROLES } from "@/lib/rbac";
import { requireApiRole } from "@/lib/session";

export async function POST(_request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiRole(POLICY_MANAGEMENT_ROLES);
    const { id } = await params;
    const existing = await prisma.policy.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Policy not found.");
    }

    const archived = await prisma.$transaction(async (tx) => {
      const record = await tx.policy.update({
        where: { id },
        data: {
          status: "ARCHIVED",
        },
      });

      await createAuditLog({
        actorUserId: user.id,
        actionType: AUDIT_ACTIONS.POLICY_ARCHIVED,
        entityType: "POLICY",
        entityId: id,
        metadata: {
          title: record.title,
        },
        tx,
      });

      return record;
    });

    return jsonData(archived);
  });
}
