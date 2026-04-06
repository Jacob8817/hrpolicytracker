"use client";

import { useState } from "react";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import { Alert, Button, Stack } from "@mui/material";

export default function DocumentDownloadButton({
  versionId,
  disabled = false,
  label = "Download document",
  variant = "outlined",
}) {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleDownload() {
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/storage/presign-download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ versionId }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error?.message || "Unable to prepare the download.");
      }

      const anchor = document.createElement("a");
      anchor.href = payload.data.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.click();
    } catch (downloadError) {
      setError(downloadError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Stack spacing={1} sx={{ minWidth: 0 }}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Button
        variant={variant}
        startIcon={<DownloadRoundedIcon />}
        disabled={disabled || isLoading}
        onClick={handleDownload}
      >
        {isLoading ? "Preparing..." : label}
      </Button>
    </Stack>
  );
}