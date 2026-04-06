import AppShell from "@/components/layout/AppShell";
import { requireCurrentUser } from "@/lib/session";

export default async function ProtectedLayout({ children }) {
  const user = await requireCurrentUser();
  return <AppShell user={user}>{children}</AppShell>;
}
