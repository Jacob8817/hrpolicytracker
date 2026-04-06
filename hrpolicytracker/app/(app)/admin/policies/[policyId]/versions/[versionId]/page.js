import { notFound } from "next/navigation";
import {
  Alert,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import PageHeader from "@/components/common/PageHeader";
import StatusChip from "@/components/common/StatusChip";
import DocumentUploader from "@/components/forms/DocumentUploader";
import PolicyVersionForm from "@/components/forms/PolicyVersionForm";
import PublishVersionButton from "@/components/forms/PublishVersionButton";
import DocumentDownloadButton from "@/components/policies/DocumentDownloadButton";
import { formatBytes, formatDate, formatDateTime } from "@/lib/date";
import { getVersionForManagement } from "@/lib/policies";
import { requirePageRole } from "@/lib/session";

export default async function AdminVersionDetailPage({ params }) {
  await requirePageRole(["ADMIN", "HR", "LEGAL"]);
  const { policyId, versionId } = await params;
  const version = await getVersionForManagement(versionId);

  if (!version || version.policyId !== policyId) {
    notFound();
  }

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Admin Portal"
        title={`${version.policy.title} / v${version.versionNumber}`}
        description="Draft versions can be edited until publication. Publishing locks the version permanently."
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, xl: 8 }}>
          {version.isPublished ? (
            <Alert severity="info">
              This version was published on {formatDateTime(version.publishedAt)} and is now immutable.
            </Alert>
          ) : (
            <PolicyVersionForm version={version} />
          )}
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {version.isPublished ? (
                    <StatusChip label="PUBLISHED" />
                  ) : (
                    <StatusChip label="DRAFT" />
                  )}
                  <StatusChip label={version.policy.status} />
                  <Chip label={`Effective ${formatDate(version.effectiveDate)}`} size="small" variant="outlined" />
                  <Chip label={`Next review ${formatDate(version.nextReviewDate)}`} size="small" variant="outlined" />
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  Acknowledgements: {version._count.acknowledgements}
                </Typography>
                {!version.isPublished ? (
                  <DocumentUploader
                    policyId={version.policyId}
                    versionId={version.id}
                    documentName={version.documentName}
                    documentSize={version.documentSize}
                  />
                ) : null}
                {version.documentName ? (
                  <>
                    <Typography variant="body2" color="text.secondary">
                      {version.documentName}
                      {version.documentSize ? ` (${formatBytes(version.documentSize)})` : ""}
                    </Typography>
                    <DocumentDownloadButton versionId={version.id} />
                  </>
                ) : (
                  <Alert severity="info">No document uploaded yet.</Alert>
                )}
                {!version.isPublished ? (
                  <PublishVersionButton
                    versionId={version.id}
                    disabled={!version.documentKey}
                  />
                ) : null}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}