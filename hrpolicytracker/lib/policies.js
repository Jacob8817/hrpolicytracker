import { PolicyStatus, PolicyVisibility } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ACKNOWLEDGING_ROLES, PRIVILEGED_POLICY_ROLES, hasAnyRole } from "@/lib/rbac";

const ownerSelect = {
  select: {
    id: true,
    name: true,
    email: true,
    image: true,
    role: true,
    department: true,
  },
};

const versionSelect = {
  id: true,
  versionNumber: true,
  effectiveDate: true,
  lastReviewDate: true,
  nextReviewDate: true,
  changeSummary: true,
  documentKey: true,
  documentName: true,
  documentMime: true,
  documentSize: true,
  checksum: true,
  isPublished: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
};

function getVersionOrderBy() {
  return [
    { isPublished: "desc" },
    { publishedAt: "desc" },
    { effectiveDate: "desc" },
    { createdAt: "desc" },
  ];
}

function getSearchWhere(search) {
  if (!search) {
    return {};
  }

  return {
    OR: [
      { title: { contains: search, mode: "insensitive" } },
      { category: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { tags: { has: search } },
    ],
  };
}

export function buildPolicyAccessWhere(user) {
  if (hasAnyRole(user, PRIVILEGED_POLICY_ROLES)) {
    return {};
  }

  const visibilityFilters = [{ visibility: PolicyVisibility.ALL_EMPLOYEES }];

  if (user?.department) {
    visibilityFilters.push({
      visibility: PolicyVisibility.RESTRICTED,
      restrictedToDepartments: { has: user.department },
    });
  }

  return {
    status: PolicyStatus.ACTIVE,
    versions: {
      some: {
        isPublished: true,
      },
    },
    OR: visibilityFilters,
  };
}

export function canUserAccessPolicy(user, policy) {
  if (!policy) {
    return false;
  }

  if (hasAnyRole(user, PRIVILEGED_POLICY_ROLES)) {
    return true;
  }

  if (policy.status !== PolicyStatus.ACTIVE) {
    return false;
  }

  if (policy.visibility === PolicyVisibility.ALL_EMPLOYEES) {
    return true;
  }

  return Boolean(
    user?.department &&
      Array.isArray(policy.restrictedToDepartments) &&
      policy.restrictedToDepartments.includes(user.department)
  );
}

export function canUserAccessVersion(user, version) {
  if (!version?.policy) {
    return false;
  }

  if (hasAnyRole(user, PRIVILEGED_POLICY_ROLES)) {
    return true;
  }

  if (!version.isPublished) {
    return false;
  }

  return canUserAccessPolicy(user, version.policy);
}

export async function getAssignableOwners() {
  return prisma.user.findMany({
    where: {
      role: {
        in: ["ADMIN", "HR", "LEGAL"],
      },
    },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      department: true,
    },
  });
}

export async function getPolicyListForUser(user, options = {}) {
  const privileged = hasAnyRole(user, PRIVILEGED_POLICY_ROLES);
  const search = options.search?.trim();

  const policies = await prisma.policy.findMany({
    where: {
      AND: [buildPolicyAccessWhere(user), getSearchWhere(search)],
    },
    include: {
      owner: ownerSelect,
      versions: {
        where: privileged ? undefined : { isPublished: true },
        orderBy: getVersionOrderBy(),
        take: privileged ? 5 : 3,
        select: {
          ...versionSelect,
          acknowledgements: hasAnyRole(user, ACKNOWLEDGING_ROLES)
            ? {
                where: {
                  userId: user.id,
                },
                select: {
                  id: true,
                  acknowledgedAt: true,
                },
              }
            : undefined,
        },
      },
    },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  });

  return policies.map((policy) => {
    const latestPublishedVersion =
      policy.versions.find((version) => version.isPublished) || null;

    return {
      ...policy,
      latestPublishedVersion,
      acknowledgement: latestPublishedVersion?.acknowledgements?.[0] || null,
    };
  });
}

export async function getPolicyForUser(user, policyId) {
  const privileged = hasAnyRole(user, PRIVILEGED_POLICY_ROLES);

  const policy = await prisma.policy.findFirst({
    where: {
      AND: [{ id: policyId }, buildPolicyAccessWhere(user)],
    },
    include: {
      owner: ownerSelect,
      versions: {
        where: privileged ? undefined : { isPublished: true },
        orderBy: getVersionOrderBy(),
        select: {
          ...versionSelect,
          acknowledgements: hasAnyRole(user, ACKNOWLEDGING_ROLES)
            ? {
                where: {
                  userId: user.id,
                },
                select: {
                  id: true,
                  acknowledgedAt: true,
                },
              }
            : undefined,
        },
      },
    },
  });

  if (!policy) {
    return null;
  }

  return {
    ...policy,
    latestPublishedVersion:
      policy.versions.find((version) => version.isPublished) || null,
  };
}

export async function getPolicyForManagement(policyId) {
  return prisma.policy.findUnique({
    where: { id: policyId },
    include: {
      owner: ownerSelect,
      versions: {
        orderBy: getVersionOrderBy(),
        select: {
          ...versionSelect,
          _count: {
            select: {
              acknowledgements: true,
            },
          },
        },
      },
    },
  });
}

export async function getVersionForManagement(versionId) {
  return prisma.policyVersion.findUnique({
    where: { id: versionId },
    include: {
      policy: {
        include: {
          owner: ownerSelect,
        },
      },
      _count: {
        select: {
          acknowledgements: true,
        },
      },
    },
  });
}