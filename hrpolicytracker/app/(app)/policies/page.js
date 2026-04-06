import Link from "next/link";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import StatusChip from "@/components/common/StatusChip";
import { formatDate } from "@/lib/date";
import { getPolicyListForUser } from "@/lib/policies";
import { requireCurrentUser } from "@/lib/session";

export default async function PoliciesPage({ searchParams }) {
  const user = await requireCurrentUser();
  const resolvedSearchParams = (await searchParams) || {};
  const search = resolvedSearchParams.search || "";
  const policies = await getPolicyListForUser(user, { search });

  const pendingCount = policies.filter((policy) => !policy.acknowledgement).length;
  const restrictedCount = policies.filter(
    (policy) => policy.visibility === "RESTRICTED"
  ).length;
  const categories = new Set(policies.map((policy) => policy.category)).size;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Employee Portal"
        title="Accessible policies"
        description="Browse the latest published policies available to you, see what still needs acknowledgement, and move quickly between current versions and history."
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Available policies"
            value={policies.length}
            helper="Published policies currently visible to your role and department."
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Pending acknowledgement"
            value={pendingCount}
            helper="Policies that still need your confirmation."
            tone="warning.main"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Restricted access"
            value={restrictedCount}
            helper={`${categories} policy categories are represented in your workspace.`}
            tone="secondary.main"
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Box
            component="form"
            action="/policies"
            sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}
          >
            <TextField
              name="search"
              defaultValue={search}
              label="Search by title, category, or tag"
              sx={{ minWidth: { xs: "100%", md: 360 }, flex: 1 }}
            />
            <Button type="submit" variant="contained" startIcon={<SearchRoundedIcon />}>
              Search
            </Button>
          </Box>
        </CardContent>
      </Card>

      {policies.length ? (
        <Grid container spacing={2.5}>
          {policies.map((policy) => (
            <Grid key={policy.id} size={{ xs: 12, xl: 6 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent sx={{ height: "100%" }}>
                  <Stack spacing={2.5} sx={{ height: "100%" }}>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      justifyContent="space-between"
                      spacing={1.5}
                    >
                      <Box>
                        <Typography variant="overline" color="text.secondary">
                          {policy.category}
                        </Typography>
                        <Link href={`/policies/${policy.id}`}>
                          <Typography variant="h5" sx={{ display: "inline-block" }}>
                            {policy.title}
                          </Typography>
                        </Link>
                      </Box>
                      {policy.acknowledgement ? (
                        <StatusChip label="ACKNOWLEDGED" />
                      ) : (
                        <StatusChip label="PENDING" />
                      )}
                    </Stack>

                    <Typography color="text.secondary" sx={{ maxWidth: 620 }}>
                      {policy.description || "No description added yet."}
                    </Typography>

                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {policy.tags.map((tag) => (
                        <Chip key={tag} label={tag} size="small" variant="outlined" />
                      ))}
                      <Chip
                        label={policy.visibility === "RESTRICTED" ? "Restricted" : "Open to all"}
                        size="small"
                        color={policy.visibility === "RESTRICTED" ? "warning" : "success"}
                      />
                    </Stack>

                    <Grid container spacing={1.5} sx={{ mt: "auto" }}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Box
                          sx={{
                            p: 1.75,
                            borderRadius: 4,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.default",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Latest published version
                          </Typography>
                          <Typography variant="subtitle1">
                            {policy.latestPublishedVersion?.versionNumber || "Not published"}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Box
                          sx={{
                            p: 1.75,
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
                            {formatDate(policy.latestPublishedVersion?.effectiveDate)}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <EmptyState
          title="No policies matched"
          description="Try clearing the search or publish a version for the policies you expect to see."
        />
      )}
    </Stack>
  );
}