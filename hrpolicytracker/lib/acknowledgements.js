import { prisma } from "@/lib/db";
import {
  ACKNOWLEDGEMENT_ELIGIBLE_ROLES,
  getDepartmentScopeForAnalytics,
} from "@/lib/rbac";

export async function getUserAcknowledgements(user) {
  return prisma.acknowledgement.findMany({
    where: {
      userId: user.id,
    },
    include: {
      policyVersion: {
        include: {
          policy: {
            select: {
              id: true,
              title: true,
              category: true,
            },
          },
        },
      },
    },
    orderBy: {
      acknowledgedAt: "desc",
    },
  });
}

export async function getAcknowledgementAnalytics(user, filters = {}) {
  const department = getDepartmentScopeForAnalytics(user, filters.department);
  const versionWhere = {
    isPublished: true,
    ...(filters.versionId ? { id: filters.versionId } : {}),
    policy: {
      ...(filters.policyId ? { id: filters.policyId } : {}),
    },
  };

  const [versions, departmentCounts, totalEligibleUsers] = await Promise.all([
    prisma.policyVersion.findMany({
      where: versionWhere,
      include: {
        policy: {
          select: {
            id: true,
            title: true,
            category: true,
            visibility: true,
            restrictedToDepartments: true,
            status: true,
          },
        },
      },
      orderBy: [{ publishedAt: "desc" }, { effectiveDate: "desc" }],
      take: 50,
    }),
    prisma.user.groupBy({
      by: ["department"],
      where: {
        role: {
          in: ACKNOWLEDGEMENT_ELIGIBLE_ROLES,
        },
        ...(department ? { department } : {}),
      },
      _count: {
        _all: true,
      },
    }),
    prisma.user.count({
      where: {
        role: {
          in: ACKNOWLEDGEMENT_ELIGIBLE_ROLES,
        },
        ...(department ? { department } : {}),
      },
    }),
  ]);

  const versionIds = versions.map((version) => version.id);
  const [acknowledgementCounts, acknowledgements] = versionIds.length
    ? await Promise.all([
        prisma.acknowledgement.groupBy({
          by: ["policyVersionId"],
          where: {
            policyVersionId: {
              in: versionIds,
            },
            ...(department
              ? {
                  user: {
                    department,
                  },
                }
              : {}),
          },
          _count: {
            _all: true,
          },
        }),
        prisma.acknowledgement.findMany({
          where: {
            policyVersionId: {
              in: versionIds,
            },
            ...(department
              ? {
                  user: {
                    department,
                  },
                }
              : {}),
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                role: true,
                department: true,
              },
            },
            policyVersion: {
              select: {
                id: true,
                versionNumber: true,
                policy: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
          orderBy: {
            acknowledgedAt: "desc",
          },
          take: 100,
        }),
      ])
    : [[], []];

  const acknowledgementCountMap = acknowledgementCounts.reduce((accumulator, item) => {
    accumulator[item.policyVersionId] = item._count._all;
    return accumulator;
  }, {});
  const departmentCountMap = departmentCounts.reduce((accumulator, item) => {
    if (item.department) {
      accumulator[item.department] = item._count._all;
    }

    return accumulator;
  }, {});

  const summaries = versions
    .map((version) => {
      const eligibleCount =
        version.policy.visibility === "RESTRICTED"
          ? version.policy.restrictedToDepartments.reduce(
              (sum, restrictedDepartment) =>
                sum + (departmentCountMap[restrictedDepartment] || 0),
              0
            )
          : totalEligibleUsers;
      const acknowledgedCount = acknowledgementCountMap[version.id] || 0;

      return {
        versionId: version.id,
        versionNumber: version.versionNumber,
        policyId: version.policyId,
        policyTitle: version.policy.title,
        departmentScope: department,
        eligibleCount,
        acknowledgedCount,
        pendingCount: Math.max(eligibleCount - acknowledgedCount, 0),
        acknowledgementRate:
          eligibleCount > 0 ? (acknowledgedCount / eligibleCount) * 100 : 0,
        publishedAt: version.publishedAt,
      };
    })
    .filter((summary) => summary.eligibleCount > 0 || !department);

  return {
    departmentScope: department,
    summaries,
    records: acknowledgements,
  };
}