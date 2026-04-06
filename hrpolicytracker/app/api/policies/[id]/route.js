import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { ApiError, parseJson, withApiHandler, jsonData } from "@/lib/api";
import { getPolicyForUser } from "@/lib/policies";
import { POLICY_MANAGEMENT_ROLES } from "@/lib/rbac";
import { requireApiRole, requireApiUser } from "@/lib/session";
import { policyCreateSchema, policyUpdateSchema } from "@/lib/validators";

export async function GET(_request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiUser();
    const { id } = await params;
    const policy = await getPolicyForUser(user, id);

    if (!policy) {
      throw new ApiError(404, "NOT_FOUND", "Policy not found.");
    }

    return jsonData(policy);
  });
}

export async function PATCH(request, { params }) {
  return withApiHandler(async () => {
    const user = await requireApiRole(POLICY_MANAGEMENT_ROLES);
    const { id } = await params;
    const existing = await prisma.policy.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Policy not found.");
    }

    const patch = await parseJson(request, policyUpdateSchema);
    const normalized = policyCreateSchema.parse({
      title: patch.title ?? existing.title,
      category: patch.category ?? existing.category,
      description: patch.description ?? existing.description ?? "",
      ownerUserId:
        patch.ownerUserId === undefined ? existing.ownerUserId : patch.ownerUserId,
      status: patch.status ?? existing.status,
      tags: patch.tags ?? existing.tags,
      visibility: patch.visibility ?? existing.visibility,
      restrictedToDepartments:
        patch.restrictedToDepartments ?? existing.restrictedToDepartments,
    });

    const updated = await prisma.$transaction(async (tx) => {
      const record = await tx.policy.update({
        where: { id },
        data: {
          title: normalized.title,
          category: normalized.category,
          description: normalized.description || null,
          ownerUserId: normalized.ownerUserId || null,
          status: normalized.status,
          tags: normalized.tags,
          visibility: normalized.visibility,
          restrictedToDepartments:
            normalized.visibility === "RESTRICTED"
              ? normalized.restrictedToDepartments
              : [],
        },
      });

      await createAuditLog({
        actorUserId: user.id,
        actionType: AUDIT_ACTIONS.POLICY_UPDATED,
        entityType: "POLICY",
        entityId: id,
        metadata: {
          title: record.title,
          status: record.status,
          visibility: record.visibility,
        },
        tx,
      });

      return record;
    });

    return jsonData(updated);
  });
}
