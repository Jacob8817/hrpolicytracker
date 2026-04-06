import { prisma } from "@/lib/db";
import { ApiError, assert, parseJson, withApiHandler, jsonData } from "@/lib/api";
import { canUserAccessVersion } from "@/lib/policies";
import { createPresignedDownloadUrl, doesObjectExist } from "@/lib/s3";
import { requireApiUser } from "@/lib/session";
import { presignDownloadSchema } from "@/lib/validators";

export async function POST(request) {
  return withApiHandler(async () => {
    const user = await requireApiUser();
    const payload = await parseJson(request, presignDownloadSchema);
    const version = await prisma.policyVersion.findUnique({
      where: { id: payload.versionId },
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
      "You do not have access to this document."
    );
    assert(
      Boolean(version.documentKey),
      404,
      "DOCUMENT_NOT_FOUND",
      "No document has been attached to this version."
    );
    assert(
      await doesObjectExist(version.documentKey),
      404,
      "DOCUMENT_NOT_FOUND",
      "The stored document is unavailable. Ask HR or Legal to upload it again."
    );

    const presigned = await createPresignedDownloadUrl(version.documentKey);
    return jsonData(presigned);
  });
}