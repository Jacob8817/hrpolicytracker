"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import { Alert, Button, Stack } from "@mui/material";

export default function AcknowledgeButton({ policyVersionId, disabled = false }) {
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleAcknowledge() {
    setMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/acknowledgements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ policyVersionId }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error?.message || "Unable to record the acknowledgement.");
      }

      setMessage({ type: "success", text: "Acknowledgement recorded." });
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack spacing={1}>
      {message ? <Alert severity={message.type}>{message.text}</Alert> : null}
      <Button
        variant="contained"
        startIcon={<DoneAllRoundedIcon />}
        onClick={handleAcknowledge}
        disabled={disabled || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "I have read and understood"}
      </Button>
    </Stack>
  );
}