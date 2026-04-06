"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import PublishRoundedIcon from "@mui/icons-material/PublishRounded";
import { Alert, Button, Stack } from "@mui/material";

export default function PublishVersionButton({ versionId, disabled }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handlePublish() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/versions/${versionId}/publish`, {
        method: "POST",
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error?.message || "Unable to publish the version.");
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (publishError) {
      setError(publishError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack spacing={1}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Button
        variant="contained"
        startIcon={<PublishRoundedIcon />}
        disabled={disabled || isSubmitting}
        onClick={handlePublish}
      >
        {isSubmitting ? "Publishing..." : "Publish version"}
      </Button>
    </Stack>
  );
}