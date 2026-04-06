import { Box, Card, CardContent, Skeleton, Stack } from "@mui/material";

export default function RootLoading() {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 3 }}>
      <Card sx={{ width: "100%", maxWidth: 1080 }}>
        <CardContent>
          <Stack spacing={2}>
            <Skeleton variant="rounded" width={160} height={32} />
            <Skeleton variant="rounded" width="70%" height={72} />
            <Skeleton variant="rounded" width="50%" height={28} />
            <Skeleton variant="rounded" width="100%" height={360} />
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}