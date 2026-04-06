import { PolicyStatus } from "@prisma/client";
import { addDays, startOfDay } from "date-fns";
import { prisma } from "@/lib/db";

export async function getReviewDashboard(days = 30) {
  const today = startOfDay(new Date());
  const upperBound = addDays(today, days);

  const include = {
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
  };

  const [dueSoon, overdue] = await Promise.all([
    prisma.policyVersion.findMany({
      where: {
        isPublished: true,
        nextReviewDate: {
          gte: today,
          lte: upperBound,
        },
        policy: {
          status: PolicyStatus.ACTIVE,
        },
      },
      include,
      orderBy: {
        nextReviewDate: "asc",
      },
    }),
    prisma.policyVersion.findMany({
      where: {
        isPublished: true,
        nextReviewDate: {
          lt: today,
        },
        policy: {
          status: PolicyStatus.ACTIVE,
        },
      },
      include,
      orderBy: {
        nextReviewDate: "asc",
      },
    }),
  ]);

  return {
    windowDays: days,
    dueSoon,
    overdue,
  };
}