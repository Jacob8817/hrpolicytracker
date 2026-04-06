import { ApiError } from "@/lib/api";

export const POLICY_MANAGEMENT_ROLES = ["ADMIN", "HR"];
export const VERSION_MANAGEMENT_ROLES = ["ADMIN", "HR", "LEGAL"];
export const AUDIT_VIEW_ROLES = ["ADMIN", "HR", "LEGAL"];
export const ACKNOWLEDGEMENT_ANALYTICS_ROLES = ["ADMIN", "HR", "MANAGER"];
export const REVIEW_VIEW_ROLES = ["ADMIN", "HR", "LEGAL"];
export const REMINDER_ROLES = ["ADMIN", "HR"];
export const ACKNOWLEDGING_ROLES = ["EMPLOYEE", "MANAGER"];
export const PRIVILEGED_POLICY_ROLES = ["ADMIN", "HR", "LEGAL"];
export const ACKNOWLEDGEMENT_ELIGIBLE_ROLES = ["EMPLOYEE", "MANAGER"];

export function hasAnyRole(user, roles) {
  return Boolean(user?.role && roles.includes(user.role));
}

export function assertRole(
  user,
  roles,
  message = "You do not have permission to perform this action."
) {
  if (!hasAnyRole(user, roles)) {
    throw new ApiError(403, "FORBIDDEN", message);
  }
}

export function getDefaultRouteForUser(user) {
  if (!user) {
    return "/login";
  }

  if (hasAnyRole(user, PRIVILEGED_POLICY_ROLES)) {
    return "/admin/policies";
  }

  if (user.role === "MANAGER") {
    return "/admin/acknowledgements";
  }

  return "/policies";
}

export function getDepartmentScopeForAnalytics(user, requestedDepartment) {
  if (user?.role === "MANAGER") {
    return user.department || null;
  }

  return requestedDepartment || null;
}
