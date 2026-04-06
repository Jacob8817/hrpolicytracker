import { jsonData, withApiHandler } from "@/lib/api";
import { REVIEW_VIEW_ROLES } from "@/lib/rbac";
import { getReviewDashboard } from "@/lib/reviews";
import { requireApiRole } from "@/lib/session";
import { reviewQuerySchema } from "@/lib/validators";

export async function GET(request) {
  return withApiHandler(async () => {
    await requireApiRole(REVIEW_VIEW_ROLES);
    const rawQuery = Object.fromEntries(new URL(request.url).searchParams.entries());
    const { days } = reviewQuerySchema.parse(rawQuery);
    const reviews = await getReviewDashboard(days);
    return jsonData(reviews);
  });
}
