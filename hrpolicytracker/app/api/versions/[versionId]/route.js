import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { ApiError, assert, parseJson, withApiHandler, jsonData } from "@/lib/api";
import { canUserAccessVersion } from "@/lib/policies";
import { VERSION_MANAGEMENT_ROLES } from "@/lib/rbac";
import { requireApiRole, requireApiUser } from "@/lib/session";
import { versionUpdateSchema } from "@/lib/validators";

export async function GET(_request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiUser();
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
      canUserAccessVersion(user, version),
      403,
      "FORBIDDEN",
      "You do not have access to this policy version."
    );

    return jsonData(version);
  });
}

export async function PATCH(request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiRole(VERSION_MANAGEMENT_ROLES);
    const { versionId } = await params;
    const existing = await prisma.policyVersion.findUnique({
      where: { id: versionId },
      include: {
        policy: true,
      },
    });

    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Policy version not found.");
    }

    assert(
      !existing.isPublished,
      409,
      "IMMUTABLE_VERSION",
      "Published versions are immutable and cannot be edited."
    );

    const patch = await parseJson(request, versionUpdateSchema);

    if (patch.documentKey) {
      assert(
        patch.documentKey.startsWith(
          `policies/${existing.policyId}/versions/${existing.id}/`
        ),
        400,
        "INVALID_DOCUMENT_KEY",
        "Document key does not match the required storage path."
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const record = await tx.policyVersion.update({
        where: { id: versionId },
        data: {
          ...(patch.versionNumber !== undefined
            ? { versionNumber: patch.versionNumber }
            : {}),
          ...(patch.effectiveDate !== undefined
            ? { effectiveDate: patch.effectiveDate }
            : {}),
          ...(patch.lastReviewDate !== undefined
            ? { lastReviewDate: patch.lastReviewDate || null }
            : {}),
          ...(patch.nextReviewDate !== undefined
            ? { nextReviewDate: patch.nextReviewDate }
            : {}),
          ...(patch.changeSummary !== undefined
            ? { changeSummary: patch.changeSummary || null }
            : {}),
          ...(patch.documentKey !== undefined ? { documentKey: patch.documentKey } : {}),
          ...(patch.documentName !== undefined
            ? { documentName: patch.documentName }
            : {}),
          ...(patch.documentMime !== undefined
            ? { documentMime: patch.documentMime }
            : {}),
          ...(patch.documentSize !== undefined
            ? { documentSize: patch.documentSize }
            : {}),
          ...(patch.checksum !== undefined ? { checksum: patch.checksum } : {}),
        },
      });

      await createAuditLog({
        actorUserId: user.id,
        actionType: AUDIT_ACTIONS.VERSION_UPDATED,
        entityType: "POLICY_VERSION",
        entityId: versionId,
        metadata: {
          versionNumber: record.versionNumber,
          policyId: record.policyId,
        },
        tx,
      });

      if (patch.documentKey) {
        await createAuditLog({
          actorUserId: user.id,
          actionType: AUDIT_ACTIONS.DOCUMENT_UPLOAD_COMPLETED,
          entityType: "POLICY_VERSION",
          entityId: versionId,
          metadata: {
            documentKey: patch.documentKey,
            documentName: patch.documentName,
          },
          tx,
        });
      }

      return record;
    });

    return jsonData(updated);
  });
}
