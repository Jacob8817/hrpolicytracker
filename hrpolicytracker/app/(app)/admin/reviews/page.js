import {
  Alert,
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
import StatCard from "@/components/common/StatCard";
import StatusChip from "@/components/common/StatusChip";
import SendReminderButton from "@/components/forms/SendReminderButton";
import { formatDate, getRelativeDueText, isOverdue } from "@/lib/date";
import { hasAnyRole } from "@/lib/rbac";
import { getReviewDashboard } from "@/lib/reviews";
import { requirePageRole } from "@/lib/session";

function ReviewTable({ title, rows, canSendReminder }) {
  if (!rows.length) {
    return (
      <EmptyState
        title={`No ${title.toLowerCase()} policies`}
        description="Nothing is currently scheduled in this review bucket."
      />
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {title}
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Policy</TableCell>
                <TableCell>Version</TableCell>
                <TableCell>Next review</TableCell>
                <TableCell>Window</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.policy.title}</TableCell>
                  <TableCell>{row.versionNumber}</TableCell>
                  <TableCell>{formatDate(row.nextReviewDate)}</TableCell>
                  <TableCell>
                    {isOverdue(row.nextReviewDate) ? (
                      <StatusChip label="OVERDUE" />
                    ) : (
                      <StatusChip label="DUE_SOON" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Stack spacing={1}>
                      <Typography variant="body2" color="text.secondary">
                        {getRelativeDueText(row.nextReviewDate)}
                      </Typography>
                      {canSendReminder ? <SendReminderButton versionId={row.id} /> : null}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}

export default async function AdminReviewsPage({ searchParams }) {
  const user = await requirePageRole(["ADMIN", "HR", "LEGAL"]);
  const resolvedSearchParams = (await searchParams) || {};
  const days = Number(resolvedSearchParams.days || 30);
  const dashboard = await getReviewDashboard(days);
  const canSendReminder = hasAnyRole(user, ["ADMIN", "HR"]);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Admin Portal"
        title="Review tracking"
        description="Monitor versions approaching their next review date and manually log reminder actions."
      />

      <Stack
        component="form"
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        action="/admin/reviews"
      >
        <TextField select name="days" defaultValue={String(days)} label="Review window">
          <MenuItem value="30">Next 30 days</MenuItem>
          <MenuItem value="60">Next 60 days</MenuItem>
          <MenuItem value="90">Next 90 days</MenuItem>
        </TextField>
        <Button type="submit" variant="contained">
          Apply window
        </Button>
      </Stack>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard label="Due soon" value={dashboard.dueSoon.length} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard label="Overdue" value={dashboard.overdue.length} tone="error.main" />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Reminder access"
            value={canSendReminder ? "Enabled" : "View only"}
            helper="HR and Admin can log reminder events."
            tone="secondary.main"
          />
        </Grid>
      </Grid>

      {canSendReminder ? null : (
        <Alert severity="info">
          Legal users can review deadlines here, but only HR and Admin can send reminder actions.
        </Alert>
      )}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12 }}>
          <ReviewTable
            title={`Due in the next ${dashboard.windowDays} days`}
            rows={dashboard.dueSoon}
            canSendReminder={canSendReminder}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <ReviewTable
            title="Overdue reviews"
            rows={dashboard.overdue}
            canSendReminder={canSendReminder}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}