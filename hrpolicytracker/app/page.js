import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getDefaultRouteForUser } from "@/lib/rbac";

export default async function HomePage() {
  const user = await getCurrentUser();
  redirect(getDefaultRouteForUser(user));
}
