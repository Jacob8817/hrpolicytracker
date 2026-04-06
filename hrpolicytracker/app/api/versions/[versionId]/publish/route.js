import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { ApiError, assert, withApiHandler, jsonData } from "@/lib/api";
import { VERSION_MANAGEMENT_ROLES } from "@/lib/rbac";
import { requireApiRole } from "@/lib/session";

export async function POST(_request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiRole(VERSION_MANAGEMENT_ROLES);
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
      !version.isPublished,
      409,
      "IMMUTABLE_VERSION",
      "This version has already been published."
    );
    assert(
      Boolean(version.documentKey),
      400,
      "DOCUMENT_REQUIRED",
      "Upload and attach a document before publishing."
    );
    assert(
      version.policy.status === "ACTIVE",
      400,
      "POLICY_ARCHIVED",
      "Archived policies cannot publish new versions."
    );

    const published = await prisma.$transaction(async (tx) => {
      const record = await tx.policyVersion.update({
        where: { id: versionId },
        data: {
          isPublished: true,
          publishedAt: new Date(),
        },
      });

      await createAuditLog({
        actorUserId: user.id,
        actionType: AUDIT_ACTIONS.VERSION_PUBLISHED,
        entityType: "POLICY_VERSION",
        entityId: versionId,
        metadata: {
          policyId: record.policyId,
          versionNumber: record.versionNumber,
        },
        tx,
      });

      return record;
    });

    return jsonData(published);
  });
}
