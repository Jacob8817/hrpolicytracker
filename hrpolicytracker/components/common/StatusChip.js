import { Chip } from "@mui/material";

const COLOR_MAP = {
  ACTIVE: "success",
  ARCHIVED: "default",
  PUBLISHED: "primary",
  DRAFT: "warning",
  ACKNOWLEDGED: "success",
  PENDING: "warning",
  OVERDUE: "error",
  DUE_SOON: "warning",
};

export default function StatusChip({ label, color }) {
  return (
    <Chip
      label={label}
      color={color || COLOR_MAP[label] || "default"}
      size="small"
      sx={{ fontWeight: 700 }}
    />
  );
}
