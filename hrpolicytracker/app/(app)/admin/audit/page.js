import {
  Box,
  Button,
  Card,
  CardContent,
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
import { AUDIT_ACTIONS, listAuditLogs } from "@/lib/audit";
import { formatDateTime } from "@/lib/date";
import { requirePageRole } from "@/lib/session";

export default async function AdminAuditPage({ searchParams }) {
  await requirePageRole(["ADMIN", "HR", "LEGAL"]);
  const resolvedSearchParams = (await searchParams) || {};
  const actionType = resolvedSearchParams.actionType || "";
  const logs = await listAuditLogs({
    actionType: actionType || undefined,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Admin Portal"
        title="Audit log"
        description="A chronological record of policy, version, storage, acknowledgement, and reminder events."
      />

      <StatCard
        label="Visible events"
        value={logs.length}
        helper="Filtered server-side and ordered from most recent to oldest."
      />

      <Stack component="form" direction={{ xs: "column", sm: "row" }} spacing={1.5}>
        <TextField
          select
          name="actionType"
          label="Action type"
          defaultValue={actionType}
          sx={{ minWidth: 280 }}
        >
          <MenuItem value="">All actions</MenuItem>
          {Object.values(AUDIT_ACTIONS).map((action) => (
            <MenuItem key={action} value={action}>
              {action}
            </MenuItem>
          ))}
        </TextField>
        <Button type="submit" variant="contained">
          Apply filter
        </Button>
      </Stack>

      {logs.length ? (
        <Card>
          <CardContent sx={{ p: 0 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Entity</TableCell>
                    <TableCell>Actor</TableCell>
                    <TableCell>Metadata</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{formatDateTime(log.createdAt)}</TableCell>
                      <TableCell>{log.actionType}</TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">{log.entityType}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {log.entityId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {log.actorUser ? (
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <ProfileAvatar user={log.actorUser} size={34} />
                            <Box>
                              <Typography variant="subtitle2">
                                {log.actorUser.name || log.actorUser.email}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {log.actorUser.role}
                              </Typography>
                            </Box>
                          </Stack>
                        ) : (
                          "System"
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography
                          component="pre"
                          variant="body2"
                          color="text.secondary"
                          sx={{ whiteSpace: "pre-wrap", m: 0, fontFamily: "inherit" }}
                        >
                          {log.metadata ? JSON.stringify(log.metadata, null, 2) : "No metadata"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No audit entries yet"
          description="Audit records will appear here as users create policies, publish versions, and acknowledge documents."
        />
      )}
    </Stack>
  );
}