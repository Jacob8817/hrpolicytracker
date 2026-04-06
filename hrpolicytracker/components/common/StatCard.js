import { Box, Card, CardContent, Stack, Typography } from "@mui/material";

export default function StatCard({ label, value, helper, tone = "primary.main" }) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Stack spacing={1.5}>
          <Box
            sx={{
              width: 52,
              height: 6,
              borderRadius: 999,
              bgcolor: tone,
            }}
          />
          <Typography variant="overline" sx={{ color: tone, letterSpacing: "0.12em" }}>
            {label}
          </Typography>
          <Typography variant="h3">{value}</Typography>
          {helper ? (
            <Typography variant="body2" color="text.secondary">
              {helper}
            </Typography>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}