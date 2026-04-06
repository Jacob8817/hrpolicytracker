import Link from "next/link";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import ProfileAvatar from "@/components/common/ProfileAvatar";
import StatCard from "@/components/common/StatCard";
import StatusChip from "@/components/common/StatusChip";
import { formatDateTime } from "@/lib/date";
import { getPolicyListForUser } from "@/lib/policies";
import { POLICY_MANAGEMENT_ROLES, hasAnyRole } from "@/lib/rbac";
import { requirePageRole } from "@/lib/session";

export default async function AdminPoliciesPage({ searchParams }) {
  const user = await requirePageRole(["ADMIN", "HR", "LEGAL"]);
  const resolvedSearchParams = (await searchParams) || {};
  const search = resolvedSearchParams.search || "";
  const policies = await getPolicyListForUser(user, { search });

  const activePolicies = policies.filter((policy) => policy.status === "ACTIVE").length;
  const archivedPolicies = policies.length - activePolicies;
  const draftVersions = policies.reduce(
    (sum, policy) => sum + policy.versions.filter((version) => !version.isPublished).length,
    0
  );

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Admin Portal"
        title="Policy repository"
        description="Create, search, and manage the policy catalog, including archived history and draft versions."
        action={
          hasAnyRole(user, POLICY_MANAGEMENT_ROLES) ? (
            <Button href="/admin/policies/new" variant="contained" startIcon={<AddRoundedIcon />}>
              New policy
            </Button>
          ) : null
        }
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard label="Policies" value={policies.length} helper="All policies visible to your role." />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Active"
            value={activePolicies}
            helper={`${archivedPolicies} archived policies remain available for history.`}
            tone="secondary.main"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Draft versions"
            value={draftVersions}
            helper="Unpublished versions currently awaiting review or release."
            tone="warning.main"
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Box
            component="form"
            action="/admin/policies"
            sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}
          >
            <TextField
              name="search"
              defaultValue={search}
              label="Search policies"
              sx={{ minWidth: { xs: "100%", md: 360 }, flex: 1 }}
            />
            <Button type="submit" variant="contained" startIcon={<SearchRoundedIcon />}>
              Search
            </Button>
          </Box>
        </CardContent>
      </Card>

      {policies.length ? (
        <Card>
          <CardContent sx={{ p: 0 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Policy</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Owner</TableCell>
                    <TableCell>Latest version</TableCell>
                    <TableCell>Updated</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {policies.map((policy) => (
                    <TableRow
                      key={policy.id}
                      hover
                      sx={{
                        "& td:first-of-type a": {
                          color: "inherit",
                          textDecoration: "none",
                        },
                      }}
                    >
                      <TableCell>
                        <Link href={`/admin/policies/${policy.id}`}>
                          <Typography variant="subtitle2">{policy.title}</Typography>
                        </Link>
                        <Typography variant="body2" color="text.secondary">
                          {policy.category}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip label={policy.status} />
                      </TableCell>
                      <TableCell>
                        {policy.owner ? (
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <ProfileAvatar user={policy.owner} size={34} />
                            <Box>
                              <Typography variant="subtitle2">
                                {policy.owner.name || policy.owner.email}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {policy.owner.department || policy.owner.role}
                              </Typography>
                            </Box>
                          </Stack>
                        ) : (
                          "Unassigned"
                        )}
                      </TableCell>
                      <TableCell>
                        {policy.latestPublishedVersion?.versionNumber ||
                          policy.versions[0]?.versionNumber ||
                          "No versions"}
                      </TableCell>
                      <TableCell>{formatDateTime(policy.updatedAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No policies found"
          description="Create a policy to start building the repository, or clear the search term."
        />
      )}
    </Stack>
  );
}