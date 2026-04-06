import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { ApiError, assert, withApiHandler, jsonData } from "@/lib/api";
import { REMINDER_ROLES } from "@/lib/rbac";
import { requireApiRole } from "@/lib/session";

export async function POST(_request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiRole(REMINDER_ROLES);
    const { versionId } = await params;
    const version = await prisma.policyVersion.findUnique({
      where: { id: versionId },
      include: {
        policy: true,
      },
    });

    if (!version) {
      throw new ApiError(404, "NOT_FOUND", "Policy version not found.");
    }

    assert(
      version.isPublished,
      400,
      "UNPUBLISHED_VERSION",
      "Review reminders can only be sent for published versions."
    );

    await createAuditLog({
      actorUserId: user.id,
      actionType: AUDIT_ACTIONS.REMINDER_SENT,
      entityType: "POLICY_VERSION",
      entityId: versionId,
      metadata: {
        policyId: version.policyId,
        nextReviewDate: version.nextReviewDate,
      },
    });

    return jsonData({
      sent: true,
      versionId,
    });
  });
}
