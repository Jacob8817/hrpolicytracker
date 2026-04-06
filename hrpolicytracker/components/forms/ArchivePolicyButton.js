"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import ArchiveRoundedIcon from "@mui/icons-material/ArchiveRounded";
import { Alert, Button, Stack } from "@mui/material";

export default function ArchivePolicyButton({ policyId, disabled }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleArchive() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/policies/${policyId}/archive`, {
        method: "POST",
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error?.message || "Unable to archive the policy.");
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (archiveError) {
      setError(archiveError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack spacing={1}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Button
        variant="outlined"
        color="warning"
        startIcon={<ArchiveRoundedIcon />}
        disabled={disabled || isSubmitting}
        onClick={handleArchive}
      >
        {isSubmitting ? "Archiving..." : "Archive policy"}
      </Button>
    </Stack>
  );
}