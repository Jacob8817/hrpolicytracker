import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { ApiError, assert, parseJson, withApiHandler, jsonData } from "@/lib/api";
import { buildPolicyDocumentKey, createPresignedUploadUrl } from "@/lib/s3";
import { VERSION_MANAGEMENT_ROLES } from "@/lib/rbac";
import { requireApiRole } from "@/lib/session";
import { presignUploadSchema } from "@/lib/validators";

export async function POST(request) {
  return withApiHandler(async () => {
    const user = await requireApiRole(VERSION_MANAGEMENT_ROLES);
    const payload = await parseJson(request, presignUploadSchema);
    const version = await prisma.policyVersion.findUnique({
      where: { id: payload.versionId },
      include: {
        policy: true,
      },
    });

    if (!version || version.policyId !== payload.policyId) {
      throw new ApiError(404, "NOT_FOUND", "Policy version not found.");
    }

    assert(
      !version.isPublished,
      409,
      "IMMUTABLE_VERSION",
      "Published versions cannot be modified."
    );

    const key = buildPolicyDocumentKey(
      payload.policyId,
      payload.versionId,
      payload.fileName
    );
    const presigned = await createPresignedUploadUrl({
      key,
      contentType: payload.contentType,
    });

    await createAuditLog({
      actorUserId: user.id,
      actionType: AUDIT_ACTIONS.DOCUMENT_UPLOAD_INITIATED,
      entityType: "POLICY_VERSION",
      entityId: payload.versionId,
      metadata: {
        documentKey: key,
        fileName: payload.fileName,
        fileSize: payload.fileSize,
      },
    });

    return jsonData(presigned);
  });
}
