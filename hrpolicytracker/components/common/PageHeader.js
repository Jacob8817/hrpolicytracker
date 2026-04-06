import { Chip, Stack, Typography } from "@mui/material";

export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <Stack
      direction={{ xs: "column", xl: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", xl: "center" }}
      spacing={2.5}
      sx={{ mb: 3 }}
    >
      <Stack spacing={1} sx={{ maxWidth: 820 }}>
        {eyebrow ? (
          <Chip
            label={eyebrow}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ width: "fit-content", letterSpacing: "0.08em" }}
          />
        ) : null}
        <Typography variant="h3">{title}</Typography>
        {description ? (
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 720 }}>
            {description}
          </Typography>
        ) : null}
      </Stack>
      {action}
    </Stack>
  );
}