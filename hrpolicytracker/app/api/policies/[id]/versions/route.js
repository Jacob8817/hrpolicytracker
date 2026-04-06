import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { ApiError, parseJson, withApiHandler, jsonData } from "@/lib/api";
import { getPolicyForUser } from "@/lib/policies";
import { VERSION_MANAGEMENT_ROLES } from "@/lib/rbac";
import { requireApiRole, requireApiUser } from "@/lib/session";
import { versionCreateSchema } from "@/lib/validators";

export async function GET(_request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiUser();
    const { id } = await params;
    const policy = await getPolicyForUser(user, id);

    if (!policy) {
      throw new ApiError(404, "NOT_FOUND", "Policy not found.");
    }

    return jsonData(policy.versions);
  });
}

export async function POST(request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiRole(VERSION_MANAGEMENT_ROLES);
    const { id } = await params;
    const policy = await prisma.policy.findUnique({
      where: { id },
    });

    if (!policy) {
      throw new ApiError(404, "NOT_FOUND", "Policy not found.");
    }

    const payload = await parseJson(request, versionCreateSchema);

    const version = await prisma.$transaction(async (tx) => {
      const created = await tx.policyVersion.create({
        data: {
          policyId: id,
          versionNumber: payload.versionNumber,
          effectiveDate: payload.effectiveDate,
          lastReviewDate: payload.lastReviewDate || null,
          nextReviewDate: payload.nextReviewDate,
          changeSummary: payload.changeSummary || null,
        },
      });

      await createAuditLog({
        actorUserId: user.id,
        actionType: AUDIT_ACTIONS.VERSION_CREATED,
        entityType: "POLICY_VERSION",
        entityId: created.id,
        metadata: {
          policyId: id,
          versionNumber: created.versionNumber,
        },
        tx,
      });

      return created;
    });

    return jsonData(version, 201);
  });
}
