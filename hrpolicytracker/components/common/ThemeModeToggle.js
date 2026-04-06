"use client";

import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import { IconButton, Tooltip } from "@mui/material";
import { useUiStore } from "@/lib/stores/useUiStore";

export default function ThemeModeToggle({ inverted = false, sx }) {
  const colorMode = useUiStore((state) => state.colorMode);
  const toggleColorMode = useUiStore((state) => state.toggleColorMode);
  const isDark = colorMode === "dark";

  return (
    <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
      <IconButton
        color="inherit"
        onClick={toggleColorMode}
        sx={{
          border: "1px solid",
          borderColor: inverted ? "rgba(255,255,255,0.18)" : "divider",
          bgcolor: inverted ? "rgba(255,255,255,0.08)" : "background.paper",
          color: inverted ? "common.white" : "inherit",
          backdropFilter: "blur(10px)",
          "&:hover": {
            bgcolor: inverted ? "rgba(255,255,255,0.14)" : "action.hover",
          },
          ...sx,
        }}
      >
        {isDark ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
      </IconButton>
    </Tooltip>
  );
}