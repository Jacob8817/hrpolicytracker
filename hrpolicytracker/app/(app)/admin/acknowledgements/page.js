import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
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
import { getAcknowledgementAnalytics } from "@/lib/acknowledgements";
import { formatDateTime, formatPercent } from "@/lib/date";
import { prisma } from "@/lib/db";
import { requirePageRole } from "@/lib/session";

export default async function AdminAcknowledgementsPage({ searchParams }) {
  const user = await requirePageRole(["ADMIN", "HR", "MANAGER"]);
  const resolvedSearchParams = (await searchParams) || {};
  const department = resolvedSearchParams.department || "";
  const [analytics, departments] = await Promise.all([
    getAcknowledgementAnalytics(user, { department }),
    user.role === "MANAGER"
      ? Promise.resolve([{ department: user.department }])
      : prisma.user.findMany({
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
  ]);

  const totalEligible = analytics.summaries.reduce(
    (sum, item) => sum + item.eligibleCount,
    0
  );
  const totalAcknowledged = analytics.summaries.reduce(
    (sum, item) => sum + item.acknowledgedCount,
    0
  );
  const totalPending = Math.max(totalEligible - totalAcknowledged, 0);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Admin Portal"
        title="Acknowledgement analytics"
        description="Track completion percentages by policy version, with department scoping for managers."
      />

      <Stack
        component="form"
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        action="/admin/acknowledgements"
      >
        <TextField
          select
          name="department"
          label="Department"
          defaultValue={analytics.departmentScope || ""}
          sx={{ minWidth: 260 }}
          InputProps={{ readOnly: user.role === "MANAGER" }}
        >
          <MenuItem value="">All departments</MenuItem>
          {departments.map((item) =>
            item.department ? (
              <MenuItem key={item.department} value={item.department}>
                {item.department}
              </MenuItem>
            ) : null
          )}
        </TextField>
        <Button type="submit" variant="contained">
          Apply filters
        </Button>
      </Stack>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard label="Eligible users" value={totalEligible} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard label="Acknowledged" value={totalAcknowledged} tone="secondary.main" />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Pending"
            value={totalPending}
            helper={`Overall completion ${formatPercent(
              totalEligible > 0 ? (totalAcknowledged / totalEligible) * 100 : 0
            )}`}
            tone="warning.main"
          />
        </Grid>
      </Grid>

      {analytics.summaries.length ? (
        <>
          <Card>
            <CardContent sx={{ p: 0 }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Policy</TableCell>
                      <TableCell>Version</TableCell>
                      <TableCell>Eligible</TableCell>
                      <TableCell>Acknowledged</TableCell>
                      <TableCell>Pending</TableCell>
                      <TableCell>Completion</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analytics.summaries.map((summary) => (
                      <TableRow key={summary.versionId}>
                        <TableCell>{summary.policyTitle}</TableCell>
                        <TableCell>{summary.versionNumber}</TableCell>
                        <TableCell>{summary.eligibleCount}</TableCell>
                        <TableCell>{summary.acknowledgedCount}</TableCell>
                        <TableCell>{summary.pendingCount}</TableCell>
                        <TableCell>{formatPercent(summary.acknowledgementRate)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Recent acknowledgements
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Policy</TableCell>
                      <TableCell>Version</TableCell>
                      <TableCell>Department</TableCell>
                      <TableCell>Timestamp</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analytics.records.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <ProfileAvatar user={record.user} size={34} />
                            <Box>
                              <Typography variant="subtitle2">
                                {record.user.name || record.user.email}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {record.user.email}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>{record.policyVersion.policy.title}</TableCell>
                        <TableCell>{record.policyVersion.versionNumber}</TableCell>
                        <TableCell>{record.user.department || "Not set"}</TableCell>
                        <TableCell>{formatDateTime(record.acknowledgedAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </>
      ) : (
        <EmptyState
          title="No published acknowledgement data"
          description="Publish a policy version and wait for staff acknowledgements to populate this dashboard."
        />
      )}
    </Stack>
  );
}