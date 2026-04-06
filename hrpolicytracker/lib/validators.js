import { z } from "zod";

const trimmedString = z.string().trim();
const optionalString = trimmedString.max(2000).optional().or(z.literal(""));
const stringArray = z
  .array(trimmedString.min(1).max(80))
  .max(25)
  .default([]);

const nullableDate = z.preprocess(
  (value) => (value === "" || value === undefined ? null : value),
  z.coerce.date().nullable().optional()
);

function enforceRestrictedDepartments(schema) {
  return schema.superRefine((value, ctx) => {
    if (
      value.visibility === "RESTRICTED" &&
      (!value.restrictedToDepartments || value.restrictedToDepartments.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Restricted policies must specify at least one department.",
        path: ["restrictedToDepartments"],
      });
    }
  });
}

const policyFields = {
  title: trimmedString.min(3, "Title is required.").max(160),
  category: trimmedString.min(2, "Category is required.").max(80),
  description: optionalString,
  ownerUserId: z.string().cuid().nullable().optional(),
  status: z.enum(["ACTIVE", "ARCHIVED"]).default("ACTIVE"),
  tags: z.array(trimmedString.min(1).max(40)).max(15).default([]),
  visibility: z.enum(["ALL_EMPLOYEES", "RESTRICTED"]).default("ALL_EMPLOYEES"),
  restrictedToDepartments: stringArray,
};

const policyBaseSchema = z.object(policyFields);
const policyUpdateBaseSchema = z.object({
  title: policyFields.title.optional(),
  category: policyFields.category.optional(),
  description: policyFields.description.optional(),
  ownerUserId: policyFields.ownerUserId.optional(),
  status: policyFields.status.optional(),
  tags: policyFields.tags.optional(),
  visibility: policyFields.visibility.optional(),
  restrictedToDepartments: policyFields.restrictedToDepartments.optional(),
});

export const loginCredentialsSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(72),
});

export const loginFormSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8, "Use at least 8 characters."),
});

export const policyFormSchema = enforceRestrictedDepartments(policyBaseSchema);
export const policyCreateSchema = policyFormSchema;
export const policyUpdateSchema = policyUpdateBaseSchema;

export const versionFormSchema = z.object({
  versionNumber: trimmedString
    .regex(/^\d+\.\d+$/, "Use a semantic-style version like 1.0 or 2.1.")
    .max(20),
  effectiveDate: z.string().min(1, "Effective date is required."),
  lastReviewDate: z.string().optional().default(""),
  nextReviewDate: z.string().min(1, "Next review date is required."),
  changeSummary: trimmedString.max(4000).optional().or(z.literal("")),
});

export const versionCreateSchema = z.object({
  versionNumber: trimmedString.regex(/^\d+\.\d+$/).max(20),
  effectiveDate: z.coerce.date(),
  lastReviewDate: nullableDate,
  nextReviewDate: z.coerce.date(),
  changeSummary: optionalString,
});

export const versionUpdateSchema = z.object({
  versionNumber: trimmedString.regex(/^\d+\.\d+$/).max(20).optional(),
  effectiveDate: z.coerce.date().optional(),
  lastReviewDate: nullableDate,
  nextReviewDate: z.coerce.date().optional(),
  changeSummary: optionalString,
  documentKey: trimmedString.max(512).nullable().optional(),
  documentName: trimmedString.max(255).nullable().optional(),
  documentMime: trimmedString.max(100).nullable().optional(),
  documentSize: z.number().int().positive().max(50 * 1024 * 1024).nullable().optional(),
  checksum: trimmedString.max(255).nullable().optional(),
});

export const presignUploadSchema = z.object({
  policyId: z.string().cuid(),
  versionId: z.string().cuid(),
  fileName: trimmedString.min(1).max(255),
  contentType: trimmedString.min(1).max(120),
  fileSize: z.number().int().positive().max(50 * 1024 * 1024),
});

export const presignDownloadSchema = z.object({
  versionId: z.string().cuid(),
});

export const acknowledgementCreateSchema = z.object({
  policyVersionId: z.string().cuid(),
});

export const reviewQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
});

export const acknowledgementQuerySchema = z.object({
  policyId: z.string().cuid().optional(),
  versionId: z.string().cuid().optional(),
  department: trimmedString.max(80).optional(),
});

export const auditQuerySchema = z.object({
  actionType: trimmedString.max(80).optional(),
  entityType: trimmedString.max(80).optional(),
  entityId: trimmedString.max(80).optional(),
  actorUserId: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});
