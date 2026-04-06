import { prisma } from "@/lib/db";
import { createAuditLog, AUDIT_ACTIONS } from "@/lib/audit";
import { getPolicyListForUser } from "@/lib/policies";
import { parseJson, withApiHandler, jsonData } from "@/lib/api";
import { POLICY_MANAGEMENT_ROLES } from "@/lib/rbac";
import { requireApiRole, requireApiUser } from "@/lib/session";
import { policyCreateSchema } from "@/lib/validators";

export async function GET(request) {
  return withApiHandler(async () => {
    const user = await requireApiUser();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const policies = await getPolicyListForUser(user, { search });
    return jsonData(policies);
  });
}

export async function POST(request) {
  return withApiHandler(async () => {
    const user = await requireApiRole(POLICY_MANAGEMENT_ROLES);
    const payload = await parseJson(request, policyCreateSchema);

    const policy = await prisma.$transaction(async (tx) => {
      const created = await tx.policy.create({
        data: {
          title: payload.title,
          category: payload.category,
          description: payload.description || null,
          ownerUserId: payload.ownerUserId || null,
          status: payload.status,
          tags: payload.tags || [],
          visibility: payload.visibility,
          restrictedToDepartments:
            payload.visibility === "RESTRICTED"
              ? payload.restrictedToDepartments
              : [],
        },
      });

      await createAuditLog({
        actorUserId: user.id,
        actionType: AUDIT_ACTIONS.POLICY_CREATED,
        entityType: "POLICY",
        entityId: created.id,
        metadata: {
          title: created.title,
          category: created.category,
        },
        tx,
      });

      return created;
    });

    return jsonData(policy, 201);
  });
}
