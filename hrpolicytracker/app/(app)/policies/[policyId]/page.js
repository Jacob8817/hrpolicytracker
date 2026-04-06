import { notFound } from "next/navigation";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import PageHeader from "@/components/common/PageHeader";
import StatusChip from "@/components/common/StatusChip";
import AcknowledgeButton from "@/components/policies/AcknowledgeButton";
import DocumentDownloadButton from "@/components/policies/DocumentDownloadButton";
import { formatBytes, formatDate, formatDateTime } from "@/lib/date";
import { getPolicyForUser } from "@/lib/policies";
import { ACKNOWLEDGING_ROLES, hasAnyRole } from "@/lib/rbac";
import { requireCurrentUser } from "@/lib/session";

function VersionHistoryRow({ version }) {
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
      <Stack spacing={1.25} sx={{ minWidth: 0 }}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Typography variant="subtitle1">Version {version.versionNumber}</Typography>
          <StatusChip label={version.isPublished ? "PUBLISHED" : "DRAFT"} />
        </Stack>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip label={`Effective ${formatDate(version.effectiveDate)}`} size="small" variant="outlined" />
          <Chip label={`Next review ${formatDate(version.nextReviewDate)}`} size="small" variant="outlined" />
          {version.documentName ? (
            <Chip label={version.documentName} size="small" variant="outlined" />
          ) : (
            <Chip label="No document attached" size="small" variant="outlined" />
          )}
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {version.changeSummary || "No change summary provided."}
        </Typography>
      </Stack>
      <Box sx={{ justifySelf: { xs: "stretch", md: "end" } }}>
        {version.documentKey ? (
          <DocumentDownloadButton versionId={version.id} label="Open file" />
        ) : (
          <Alert severity="info">No file</Alert>
        )}
      </Box>
    </Box>
  );
}

export default async function PolicyDetailPage({ params }) {
  const user = await requireCurrentUser();
  const { policyId } = await params;
  const policy = await getPolicyForUser(user, policyId);

  if (!policy) {
    notFound();
  }

  const latestVersion = policy.latestPublishedVersion;
  const alreadyAcknowledged = Boolean(latestVersion?.acknowledgements?.[0]);
  const hasLatestDocument = Boolean(latestVersion?.documentKey);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Policy Detail"
        title={policy.title}
        description={policy.description || "No description has been added yet."}
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, xl: 8 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <StatusChip label={policy.status} />
                  <StatusChip
                    label={policy.visibility === "RESTRICTED" ? "Restricted" : "Open"}
                    color={policy.visibility === "RESTRICTED" ? "warning" : "success"}
                  />
                  {policy.owner?.name || policy.owner?.email ? (
                    <Chip
                      label={`Owner ${policy.owner?.name || policy.owner?.email}`}
                      variant="outlined"
                      size="small"
                    />
                  ) : null}
                </Stack>

                {latestVersion ? (
                  <Stack spacing={2.5}>
                    <Typography variant="h4">
                      Active version {latestVersion.versionNumber}
                    </Typography>
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 4,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.default",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Effective date
                          </Typography>
                          <Typography variant="subtitle1">
                            {formatDate(latestVersion.effectiveDate)}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 4,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.default",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Next review
                          </Typography>
                          <Typography variant="subtitle1">
                            {formatDate(latestVersion.nextReviewDate)}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 4,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.default",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Attachment
                          </Typography>
                          <Typography variant="subtitle1" noWrap>
                            {latestVersion.documentName || "No document attached"}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                    <Typography color="text.secondary">
                      {latestVersion.changeSummary || "No change summary provided."}
                    </Typography>
                    {latestVersion.documentName ? (
                      <Typography variant="body2" color="text.secondary">
                        {latestVersion.documentName}
                        {latestVersion.documentSize
                          ? ` (${formatBytes(latestVersion.documentSize)})`
                          : ""}
                      </Typography>
                    ) : (
                      <Alert severity="info">
                        This published version does not have a document attached yet.
                      </Alert>
                    )}
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1.5}
                      alignItems={{ xs: "stretch", sm: "center" }}
                    >
                      <DocumentDownloadButton
                        versionId={latestVersion.id}
                        disabled={!hasLatestDocument}
                        label={hasLatestDocument ? "Open published file" : "No file uploaded"}
                      />
                      {hasAnyRole(user, ACKNOWLEDGING_ROLES) ? (
                        alreadyAcknowledged ? (
                          <Alert severity="success">
                            Acknowledged on {formatDateTime(latestVersion.acknowledgements[0].acknowledgedAt)}.
                          </Alert>
                        ) : (
                          <AcknowledgeButton policyVersionId={latestVersion.id} />
                        )
                      ) : null}
                    </Stack>
                  </Stack>
                ) : (
                  <Alert severity="warning">
                    No published version is available for this policy yet.
                  </Alert>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Version history</Typography>
                <Typography variant="body2" color="text.secondary">
                  Published versions remain immutable, and acknowledgements always point to a specific release.
                </Typography>
                <Divider />
                <Stack divider={<Divider flexItem />}>
                  {policy.versions.map((version) => (
                    <VersionHistoryRow key={version.id} version={version} />
                  ))}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}