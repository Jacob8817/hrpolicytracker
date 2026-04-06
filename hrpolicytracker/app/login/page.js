import { redirect } from "next/navigation";
import { Box, Card, CardContent, Chip, Grid, Stack, Typography } from "@mui/material";
import ThemeModeToggle from "@/components/common/ThemeModeToggle";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/session";
import { getDefaultRouteForUser } from "@/lib/rbac";

const highlights = [
  "Immutable policy versions tied to acknowledgements",
  "Department-aware access for restricted policies",
  "Review reminders and audit logging on critical actions",
];

export default async function LoginPage({ searchParams }) {
  const user = await getCurrentUser();

  if (user) {
    redirect(getDefaultRouteForUser(user));
  }

  const resolvedSearchParams = (await searchParams) || {};
  const callbackUrl = resolvedSearchParams.callbackUrl || "/";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 4,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 1180,
          overflow: "hidden",
          borderRadius: 8,
        }}
      >
        <Grid container>
          <Grid
            size={{ xs: 12, lg: 6.5 }}
            sx={{
              p: { xs: 3, md: 5 },
              background:
                "radial-gradient(circle at top left, rgba(122,162,255,0.28), transparent 30%), linear-gradient(180deg, #0d1b2a 0%, #14253d 100%)",
              color: "#ffffff",
            }}
          >
            <Stack spacing={3} sx={{ height: "100%" }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Chip
                  label="HR PolicyTracker"
                  sx={{
                    width: "fit-content",
                    bgcolor: "rgba(255,255,255,0.12)",
                    color: "#ffffff",
                    fontWeight: 700,
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
                <ThemeModeToggle inverted />
              </Stack>
              <Stack spacing={2} sx={{ maxWidth: 520, pt: { md: 4 } }}>
                <Typography variant="h2">Policy governance without spreadsheet drift.</Typography>
                <Typography variant="body1" sx={{ opacity: 0.84, maxWidth: 500 }}>
                  Centralize policy documents, immutable versions, acknowledgements,
                  review deadlines, and audit history in one secure dashboard.
                </Typography>
              </Stack>
              <Grid container spacing={1.5} sx={{ mt: "auto" }}>
                {highlights.map((item, index) => (
                  <Grid key={item} size={{ xs: 12 }}>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "auto 1fr",
                        gap: 1.5,
                        alignItems: "start",
                        p: 2,
                        borderRadius: 4,
                        border: "1px solid rgba(255,255,255,0.08)",
                        bgcolor: index === 0 ? "rgba(122,162,255,0.14)" : "rgba(255,255,255,0.06)",
                      }}
                    >
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          display: "grid",
                          placeItems: "center",
                          bgcolor: "rgba(255,255,255,0.12)",
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {index + 1}
                      </Box>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        {item}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </Grid>
          <Grid
            size={{ xs: 12, lg: 5.5 }}
            sx={{
              background:
                "linear-gradient(180deg, rgba(249,251,255,0.98), rgba(244,247,252,0.96))",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 }, height: "100%" }}>
              <Stack justifyContent="center" sx={{ height: "100%" }}>
                <Box
                  sx={{
                    p: { xs: 0, md: 3.5 },
                    borderRadius: 6,
                    border: { xs: "none", md: "1px solid" },
                    borderColor: { md: "divider" },
                    bgcolor: { md: "rgba(255,255,255,0.82)" },
                    boxShadow: { md: "0 16px 38px rgba(15, 36, 64, 0.08)" },
                  }}
                >
                  <Stack spacing={3}>
                    <Box>
                      <Typography variant="overline" sx={{ color: "primary.main", letterSpacing: "0.12em" }}>
                        Workspace access
                      </Typography>
                      <Typography variant="h3">Sign in</Typography>
                      <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
                        Use your workspace credentials to open the dashboard and continue where you left off.
                      </Typography>
                    </Box>
                    <LoginForm callbackUrl={callbackUrl} />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
}