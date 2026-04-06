import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { notFound } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import PageHeader from "@/components/common/PageHeader";
import ProfileAvatar from "@/components/common/ProfileAvatar";
import StatusChip from "@/components/common/StatusChip";
import ArchivePolicyButton from "@/components/forms/ArchivePolicyButton";
import CreateVersionForm from "@/components/forms/CreateVersionForm";
import PolicyForm from "@/components/forms/PolicyForm";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/date";
import { getAssignableOwners, getPolicyForManagement } from "@/lib/policies";
import { POLICY_MANAGEMENT_ROLES, hasAnyRole } from "@/lib/rbac";
import { requirePageRole } from "@/lib/session";

function VersionRow({ policyId, version }) {
  return (
    <Box
      sx={{
        py: 2,
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
        gap: 2,
        alignItems: "center",
      }}
    >
      <Stack spacing={1}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Typography variant="subtitle1">Version {version.versionNumber}</Typography>
          <StatusChip label={version.isPublished ? "PUBLISHED" : "DRAFT"} />
        </Stack>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip label={`Effective ${formatDate(version.effectiveDate)}`} size="small" variant="outlined" />
          <Chip label={`Next review ${formatDate(version.nextReviewDate)}`} size="small" variant="outlined" />
          <Chip label={`${version._count.acknowledgements} acknowledgements`} size="small" variant="outlined" />
        </Stack>
      </Stack>
      <Box>
        <Button href={`/admin/policies/${policyId}/versions/${version.id}`} variant="outlined">
          Open version
        </Button>
      </Box>
    </Box>
  );
}

export default async function AdminPolicyDetailPage({ params }) {
  const user = await requirePageRole(["ADMIN", "HR", "LEGAL"]);
  const { policyId } = await params;
  const policy = await getPolicyForManagement(policyId);

  if (!policy) {
    notFound();
  }

  const canManagePolicy = hasAnyRole(user, POLICY_MANAGEMENT_ROLES);
  const [owners, departments] = canManagePolicy
    ? await Promise.all([
        getAssignableOwners(),
        prisma.user.findMany({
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
        }),
      ])
    : [[], []];

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Admin Portal"
        title={policy.title}
        description="Manage policy metadata, draft new versions, and inspect the version history."
        action={
          canManagePolicy ? (
            <ArchivePolicyButton
              policyId={policy.id}
              disabled={policy.status === "ARCHIVED"}
            />
          ) : null
        }
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, xl: 7 }}>
          {canManagePolicy ? (
            <PolicyForm
              mode="edit"
              policyId={policy.id}
              owners={owners}
              departmentOptions={departments.map((item) => item.department).filter(Boolean)}
              initialValues={policy}
            />
          ) : (
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <StatusChip label={policy.status} />
                    <StatusChip
                      label={policy.visibility === "RESTRICTED" ? "Restricted" : "Open"}
                      color={policy.visibility === "RESTRICTED" ? "warning" : "success"}
                    />
                    {policy.restrictedToDepartments?.map((department) => (
                      <Chip key={department} label={department} size="small" variant="outlined" />
                    ))}
                  </Stack>
                  <Typography color="text.secondary">
                    {policy.description || "No description added yet."}
                  </Typography>
                  {policy.owner ? (
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <ProfileAvatar user={policy.owner} size={40} />
                      <Box>
                        <Typography variant="subtitle2">
                          {policy.owner.name || policy.owner.email}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {policy.owner.role}
                        </Typography>
                      </Box>
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Owner: Unassigned
                    </Typography>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    Updated: {formatDateTime(policy.updatedAt)}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Grid>
        <Grid size={{ xs: 12, xl: 5 }}>
          <Box id="create-version">
            <CreateVersionForm policyId={policy.id} />
          </Box>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
            >
              <Typography variant="h6">Versions</Typography>
              <Button href="#create-version" variant="text" startIcon={<AddRoundedIcon />}>
                Create another version
              </Button>
            </Stack>
            {policy.versions.length ? (
              <Stack divider={<Divider flexItem />}>
                {policy.versions.map((version) => (
                  <VersionRow key={version.id} policyId={policy.id} version={version} />
                ))}
              </Stack>
            ) : (
              <Alert severity="info">
                No versions exist yet. Create the first draft to begin document management.
              </Alert>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}