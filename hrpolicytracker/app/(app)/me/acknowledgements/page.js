import {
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
  Typography,
} from "@mui/material";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { getUserAcknowledgements } from "@/lib/acknowledgements";
import { formatDateTime } from "@/lib/date";
import { requireCurrentUser } from "@/lib/session";

export default async function MyAcknowledgementsPage() {
  const user = await requireCurrentUser();
  const records = await getUserAcknowledgements(user);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Employee Portal"
        title="My acknowledgements"
        description="A complete history of the policy versions you have already acknowledged."
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <StatCard label="Acknowledged versions" value={records.length} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <StatCard
            label="Most recent acknowledgement"
            value={records[0] ? formatDateTime(records[0].acknowledgedAt) : "None yet"}
            tone="secondary.main"
          />
        </Grid>
      </Grid>

      {records.length ? (
        <Card>
          <CardContent sx={{ p: 0 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Policy</TableCell>
                    <TableCell>Version</TableCell>
                    <TableCell>Acknowledged at</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {record.policyVersion.policy.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {record.policyVersion.policy.category}
                        </Typography>
                      </TableCell>
                      <TableCell>{record.policyVersion.versionNumber}</TableCell>
                      <TableCell>{formatDateTime(record.acknowledgedAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No acknowledgements yet"
          description="Your acknowledgement history will appear here once you confirm a published policy."
        />
      )}
    </Stack>
  );
}