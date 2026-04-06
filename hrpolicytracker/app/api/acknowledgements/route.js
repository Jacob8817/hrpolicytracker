import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { getAcknowledgementAnalytics, getUserAcknowledgements } from "@/lib/acknowledgements";
import { ApiError, assert, parseJson, withApiHandler, jsonData } from "@/lib/api";
import { canUserAccessVersion } from "@/lib/policies";
import {
  ACKNOWLEDGEMENT_ANALYTICS_ROLES,
  ACKNOWLEDGING_ROLES,
  hasAnyRole,
} from "@/lib/rbac";
import { requireApiUser } from "@/lib/session";
import {
  acknowledgementCreateSchema,
  acknowledgementQuerySchema,
} from "@/lib/validators";

export async function GET(request) {
  return withApiHandler(async () => {
    const user = await requireApiUser();
    const rawQuery = Object.fromEntries(new URL(request.url).searchParams.entries());
    const query = acknowledgementQuerySchema.parse(rawQuery);

    if (hasAnyRole(user, ACKNOWLEDGEMENT_ANALYTICS_ROLES)) {
      const analytics = await getAcknowledgementAnalytics(user, query);
      return jsonData(analytics);
    }

    const records = await getUserAcknowledgements(user);
    return jsonData(records);
  });
}

export async function POST(request) {
  return withApiHandler(async () => {
    const user = await requireApiUser();
    assert(
      hasAnyRole(user, ACKNOWLEDGING_ROLES),
      403,
      "FORBIDDEN",
      "Only employees and managers can acknowledge policy versions."
    );

    const payload = await parseJson(request, acknowledgementCreateSchema);
    const version = await prisma.policyVersion.findUnique({
      where: { id: payload.policyVersionId },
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
      "Only published versions can be acknowledged."
    );
    assert(
      canUserAccessVersion(user, version),
      403,
      "FORBIDDEN",
      "You do not have access to this policy version."
    );

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      null;
    const userAgent = request.headers.get("user-agent") || null;

    const acknowledgement = await prisma.$transaction(async (tx) => {
      const created = await tx.acknowledgement.create({
        data: {
          userId: user.id,
          policyVersionId: payload.policyVersionId,
          ipAddress,
          userAgent,
        },
      });

      await createAuditLog({
        actorUserId: user.id,
        actionType: AUDIT_ACTIONS.ACKNOWLEDGEMENT_RECORDED,
        entityType: "POLICY_VERSION",
        entityId: payload.policyVersionId,
        metadata: {
          policyId: version.policyId,
          acknowledgedAt: created.acknowledgedAt,
        },
        tx,
      });

      return created;
    });

    return jsonData(acknowledgement, 201);
  });
}
