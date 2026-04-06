import { listAuditLogs } from "@/lib/audit";
import { jsonData, withApiHandler } from "@/lib/api";
import { AUDIT_VIEW_ROLES } from "@/lib/rbac";
import { requireApiRole } from "@/lib/session";
import { auditQuerySchema } from "@/lib/validators";

export async function GET(request) {
  return withApiHandler(async () => {
    await requireApiRole(AUDIT_VIEW_ROLES);
    const rawQuery = Object.fromEntries(new URL(request.url).searchParams.entries());
    const filters = auditQuerySchema.parse(rawQuery);
    const logs = await listAuditLogs(filters);
    return jsonData(logs);
  });
}
