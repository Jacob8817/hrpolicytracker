import { Card, CardContent, Grid, Skeleton, Stack } from "@mui/material";

export default function AppLoading() {
  return (
    <Stack spacing={3}>
      <Stack spacing={1.5}>
        <Skeleton variant="rounded" width={140} height={28} />
        <Skeleton variant="rounded" width="42%" height={54} />
        <Skeleton variant="rounded" width="58%" height={26} />
      </Stack>
      <Grid container spacing={2.5}>
        {[1, 2, 3].map((item) => (
          <Grid key={item} size={{ xs: 12, md: 4 }}>
            <Card>
              <CardContent>
                <Stack spacing={1.5}>
                  <Skeleton variant="rounded" width={90} height={14} />
                  <Skeleton variant="rounded" width="40%" height={44} />
                  <Skeleton variant="rounded" width="100%" height={24} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Skeleton variant="rounded" width="32%" height={28} />
            <Skeleton variant="rounded" width="100%" height={260} />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}