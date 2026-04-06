const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const avatarForRole = {
  ADMIN: "/avatars/admin.svg",
  HR: "/avatars/hr.svg",
  LEGAL: "/avatars/legal.svg",
  MANAGER: "/avatars/manager.svg",
  EMPLOYEE: "/avatars/employee.svg",
};

async function createUser(data, passwordHash) {
  return prisma.user.create({
    data: {
      ...data,
      image: data.image || avatarForRole[data.role] || "/avatars/employee.svg",
      passwordHash,
    },
  });
}

async function main() {
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(defaultPassword, 12);

  await prisma.$transaction([
    prisma.acknowledgement.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.policyVersion.deleteMany(),
    prisma.policy.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const admin = await createUser(
    {
      name: "Avery Admin",
      email: "admin@hrpolicytracker.local",
      role: "ADMIN",
      department: "People Ops",
    },
    passwordHash
  );

  const hr = await createUser(
    {
      name: "Harper HR",
      email: "hr@hrpolicytracker.local",
      role: "HR",
      department: "People Ops",
    },
    passwordHash
  );

  const legal = await createUser(
    {
      name: "Logan Legal",
      email: "legal@hrpolicytracker.local",
      role: "LEGAL",
      department: "Legal",
    },
    passwordHash
  );

  const manager = await createUser(
    {
      name: "Morgan Manager",
      email: "manager@hrpolicytracker.local",
      role: "MANAGER",
      department: "Engineering",
    },
    passwordHash
  );

  const employee = await createUser(
    {
      name: "Elliot Employee",
      email: "employee@hrpolicytracker.local",
      role: "EMPLOYEE",
      department: "Engineering",
    },
    passwordHash
  );

  const finance = await createUser(
    {
      name: "Finley Finance",
      email: "finance@hrpolicytracker.local",
      role: "EMPLOYEE",
      department: "Finance",
    },
    passwordHash
  );

  const salesManager = await createUser(
    {
      name: "Sasha Sales",
      email: "sales.manager@hrpolicytracker.local",
      role: "MANAGER",
      department: "Sales",
    },
    passwordHash
  );

  const salesRep = await createUser(
    {
      name: "Casey Client",
      email: "sales@hrpolicytracker.local",
      role: "EMPLOYEE",
      department: "Sales",
    },
    passwordHash
  );

  const securityManager = await createUser(
    {
      name: "Riley Security",
      email: "security.manager@hrpolicytracker.local",
      role: "MANAGER",
      department: "Security",
    },
    passwordHash
  );

  const itSpecialist = await createUser(
    {
      name: "Taylor IT",
      email: "it@hrpolicytracker.local",
      role: "EMPLOYEE",
      department: "IT",
    },
    passwordHash
  );

  const productEmployee = await createUser(
    {
      name: "Parker Product",
      email: "product@hrpolicytracker.local",
      role: "EMPLOYEE",
      department: "Product",
    },
    passwordHash
  );

  const operationsEmployee = await createUser(
    {
      name: "Jordan Operations",
      email: "operations@hrpolicytracker.local",
      role: "EMPLOYEE",
      department: "Operations",
    },
    passwordHash
  );

  const marketingEmployee = await createUser(
    {
      name: "Quinn Marketing",
      email: "marketing@hrpolicytracker.local",
      role: "EMPLOYEE",
      department: "Marketing",
    },
    passwordHash
  );

  const codeOfConduct = await prisma.policy.create({
    data: {
      title: "Code of Conduct",
      category: "Employee Relations",
      description:
        "Behavioral standards, reporting channels, and expectations for every employee.",
      ownerUserId: hr.id,
      status: "ACTIVE",
      tags: ["culture", "ethics", "conduct"],
      visibility: "ALL_EMPLOYEES",
    },
  });

  const codeOfConductV1 = await prisma.policyVersion.create({
    data: {
      policyId: codeOfConduct.id,
      versionNumber: "1.0",
      effectiveDate: new Date("2025-01-01"),
      lastReviewDate: new Date("2025-12-15"),
      nextReviewDate: new Date("2026-04-15"),
      changeSummary: "Initial company-wide release.",
      isPublished: true,
      publishedAt: new Date("2025-01-01T09:00:00.000Z"),
    },
  });

  await prisma.policyVersion.create({
    data: {
      policyId: codeOfConduct.id,
      versionNumber: "1.1",
      effectiveDate: new Date("2026-05-01"),
      nextReviewDate: new Date("2026-11-01"),
      changeSummary: "Clarifies escalation channels and investigation timelines.",
      isPublished: false,
    },
  });

  const remoteWork = await prisma.policy.create({
    data: {
      title: "Remote Work Policy",
      category: "Operations",
      description:
        "Eligibility, location rules, equipment expectations, and availability standards.",
      ownerUserId: legal.id,
      status: "ACTIVE",
      tags: ["remote", "hybrid", "equipment"],
      visibility: "RESTRICTED",
      restrictedToDepartments: ["Engineering", "People Ops", "Product", "Sales"],
    },
  });

  const remoteWorkV2 = await prisma.policyVersion.create({
    data: {
      policyId: remoteWork.id,
      versionNumber: "2.0",
      effectiveDate: new Date("2025-08-01"),
      lastReviewDate: new Date("2025-12-01"),
      nextReviewDate: new Date("2026-03-28"),
      changeSummary: "Adds hybrid scheduling and home-office reimbursement guidance.",
      isPublished: true,
      publishedAt: new Date("2025-08-01T09:00:00.000Z"),
    },
  });

  const financeControls = await prisma.policy.create({
    data: {
      title: "Finance Controls Policy",
      category: "Compliance",
      description:
        "Approval thresholds, dual control requirements, and retention rules for financial workflows.",
      ownerUserId: legal.id,
      status: "ACTIVE",
      tags: ["finance", "approvals", "compliance"],
      visibility: "RESTRICTED",
      restrictedToDepartments: ["Finance"],
    },
  });

  const financeControlsV1 = await prisma.policyVersion.create({
    data: {
      policyId: financeControls.id,
      versionNumber: "1.0",
      effectiveDate: new Date("2025-02-10"),
      lastReviewDate: new Date("2025-11-10"),
      nextReviewDate: new Date("2026-05-10"),
      changeSummary: "Initial restricted controls release for finance teams.",
      isPublished: true,
      publishedAt: new Date("2025-02-10T09:00:00.000Z"),
    },
  });

  const incidentResponse = await prisma.policy.create({
    data: {
      title: "Incident Response Policy",
      category: "Security",
      description:
        "Defines severity, escalation timelines, and department responsibilities during security incidents.",
      ownerUserId: legal.id,
      status: "ACTIVE",
      tags: ["security", "incident", "response"],
      visibility: "RESTRICTED",
      restrictedToDepartments: ["Security", "IT", "Engineering"],
    },
  });

  const incidentResponseV3 = await prisma.policyVersion.create({
    data: {
      policyId: incidentResponse.id,
      versionNumber: "3.0",
      effectiveDate: new Date("2025-09-15"),
      lastReviewDate: new Date("2026-01-10"),
      nextReviewDate: new Date("2026-04-02"),
      changeSummary: "Introduces 24/7 response coverage and evidence handling updates.",
      isPublished: true,
      publishedAt: new Date("2025-09-15T09:00:00.000Z"),
    },
  });

  const travelPolicy = await prisma.policy.create({
    data: {
      title: "Travel and Expense Policy",
      category: "Operations",
      description:
        "Covers booking rules, reimbursement timelines, approval thresholds, and card usage expectations.",
      ownerUserId: hr.id,
      status: "ACTIVE",
      tags: ["travel", "expense", "reimbursement"],
      visibility: "ALL_EMPLOYEES",
    },
  });

  const travelPolicyV1 = await prisma.policyVersion.create({
    data: {
      policyId: travelPolicy.id,
      versionNumber: "1.0",
      effectiveDate: new Date("2025-04-01"),
      lastReviewDate: new Date("2025-12-05"),
      nextReviewDate: new Date("2026-04-20"),
      changeSummary: "Standardizes pre-approval and reimbursement expectations across departments.",
      isPublished: true,
      publishedAt: new Date("2025-04-01T09:00:00.000Z"),
    },
  });

  const dataRetention = await prisma.policy.create({
    data: {
      title: "Data Retention Policy",
      category: "Compliance",
      description:
        "Sets baseline retention timelines and deletion expectations for operational and customer records.",
      ownerUserId: legal.id,
      status: "ACTIVE",
      tags: ["records", "retention", "privacy"],
      visibility: "ALL_EMPLOYEES",
    },
  });

  const dataRetentionV2 = await prisma.policyVersion.create({
    data: {
      policyId: dataRetention.id,
      versionNumber: "2.0",
      effectiveDate: new Date("2025-06-12"),
      lastReviewDate: new Date("2025-12-20"),
      nextReviewDate: new Date("2026-05-18"),
      changeSummary: "Aligns retention schedules with audit and privacy review outcomes.",
      isPublished: true,
      publishedAt: new Date("2025-06-12T09:00:00.000Z"),
    },
  });

  const officeAttendance = await prisma.policy.create({
    data: {
      title: "Office Attendance Policy",
      category: "Workplace",
      description:
        "Legacy attendance expectations retained for historical audit context.",
      ownerUserId: hr.id,
      status: "ARCHIVED",
      tags: ["office", "attendance", "legacy"],
      visibility: "ALL_EMPLOYEES",
    },
  });

  await prisma.policyVersion.create({
    data: {
      policyId: officeAttendance.id,
      versionNumber: "1.0",
      effectiveDate: new Date("2024-03-01"),
      lastReviewDate: new Date("2024-12-01"),
      nextReviewDate: new Date("2025-03-01"),
      changeSummary: "Archived after remote and hybrid guidance was consolidated elsewhere.",
      isPublished: true,
      publishedAt: new Date("2024-03-01T09:00:00.000Z"),
    },
  });

  await prisma.acknowledgement.createMany({
    data: [
      {
        userId: manager.id,
        policyVersionId: codeOfConductV1.id,
        acknowledgedAt: new Date("2025-01-06T10:00:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: employee.id,
        policyVersionId: codeOfConductV1.id,
        acknowledgedAt: new Date("2025-01-06T10:05:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: salesManager.id,
        policyVersionId: codeOfConductV1.id,
        acknowledgedAt: new Date("2025-01-08T09:30:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: finance.id,
        policyVersionId: financeControlsV1.id,
        acknowledgedAt: new Date("2025-02-12T11:15:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: manager.id,
        policyVersionId: remoteWorkV2.id,
        acknowledgedAt: new Date("2025-08-04T09:30:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: productEmployee.id,
        policyVersionId: remoteWorkV2.id,
        acknowledgedAt: new Date("2025-08-05T08:45:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: securityManager.id,
        policyVersionId: incidentResponseV3.id,
        acknowledgedAt: new Date("2025-09-18T07:20:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: itSpecialist.id,
        policyVersionId: incidentResponseV3.id,
        acknowledgedAt: new Date("2025-09-18T07:26:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: operationsEmployee.id,
        policyVersionId: travelPolicyV1.id,
        acknowledgedAt: new Date("2025-04-03T12:40:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: marketingEmployee.id,
        policyVersionId: dataRetentionV2.id,
        acknowledgedAt: new Date("2025-06-20T10:15:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
      {
        userId: salesRep.id,
        policyVersionId: travelPolicyV1.id,
        acknowledgedAt: new Date("2025-04-05T15:10:00.000Z"),
        ipAddress: "127.0.0.1",
        userAgent: "Seed Script",
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorUserId: hr.id,
        actionType: "POLICY_CREATED",
        entityType: "POLICY",
        entityId: codeOfConduct.id,
        metadata: { title: codeOfConduct.title },
      },
      {
        actorUserId: legal.id,
        actionType: "VERSION_PUBLISHED",
        entityType: "POLICY_VERSION",
        entityId: remoteWorkV2.id,
        metadata: { versionNumber: remoteWorkV2.versionNumber },
      },
      {
        actorUserId: employee.id,
        actionType: "ACKNOWLEDGEMENT_RECORDED",
        entityType: "POLICY_VERSION",
        entityId: codeOfConductV1.id,
        metadata: { policyId: codeOfConduct.id },
      },
      {
        actorUserId: securityManager.id,
        actionType: "REMINDER_SENT",
        entityType: "POLICY_VERSION",
        entityId: incidentResponseV3.id,
        metadata: { note: "Seeded historical reminder event" },
      },
    ],
  });

  console.log("Seed complete.");
  console.log(`Default password for seeded users: ${defaultPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });