import PageHeader from "@/components/common/PageHeader";
import PolicyForm from "@/components/forms/PolicyForm";
import { prisma } from "@/lib/db";
import { getAssignableOwners } from "@/lib/policies";
import { requirePageRole } from "@/lib/session";

export default async function NewPolicyPage() {
  await requirePageRole(["ADMIN", "HR"]);
  const owners = await getAssignableOwners();
  const departments = await prisma.user.findMany({
    where: {
      department: {
        not: null,
      },
    },
    select: {
      department: true,
    },
    distinct: ["department"],
    orderBy: {
      department: "asc",
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="Admin Portal"
        title="Create policy"
        description="Define the policy metadata, scope, owner, and visibility before adding versioned documents."
      />
      <PolicyForm
        mode="create"
        owners={owners}
        departmentOptions={departments.map((item) => item.department).filter(Boolean)}
      />
    </>
  );
}
