import { cache } from "react";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getDefaultRouteForUser, hasAnyRole } from "@/lib/rbac";

const currentUserSelect = {
  id: true,
  name: true,
  email: true,
  image: true,
  role: true,
  department: true,
  createdAt: true,
  updatedAt: true,
};

export const getCurrentUser = cache(async function getCurrentUser() {
  const session = await getServerAuthSession();

  if (!session?.user?.id) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: currentUserSelect,
  });
});

export async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requirePageRole(roles) {
  const user = await requireCurrentUser();

  if (!hasAnyRole(user, roles)) {
    redirect(getDefaultRouteForUser(user));
  }

  return user;
}

export async function requireApiUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new ApiError(401, "UNAUTHORIZED", "You must be signed in.");
  }

  return user;
}

export async function requireApiRole(roles, message) {
  const user = await requireApiUser();

  if (!hasAnyRole(user, roles)) {
    throw new ApiError(
      403,
      "FORBIDDEN",
      message || "You do not have permission to perform this action."
    );
  }

  return user;
}