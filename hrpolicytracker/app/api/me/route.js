import { withApiHandler, jsonData } from "@/lib/api";
import { requireApiUser } from "@/lib/session";

export async function GET() {
  return withApiHandler(async () => {
    const user = await requireApiUser();
    return jsonData(user);
  });
}
