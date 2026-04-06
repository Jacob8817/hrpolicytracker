import { Box, Card, CardContent, Stack, Typography } from "@mui/material";

export default function EmptyState({ title, description }) {
  return (
    <Card>
      <CardContent sx={{ py: 5 }}>
        <Stack spacing={1.5} alignItems="flex-start">
          <Box
            sx={{
              px: 1.5,
              py: 0.5,
              borderRadius: 999,
              bgcolor: "action.hover",
              color: "text.secondary",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            EMPTY STATE
          </Box>
          <Typography variant="h5">{title}</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 560 }}>
            {description}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}