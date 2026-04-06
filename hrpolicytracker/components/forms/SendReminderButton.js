"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import { Alert, Button, Stack } from "@mui/material";

export default function SendReminderButton({ versionId }) {
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSendReminder() {
    setMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/reviews/${versionId}/send-reminder`, {
        method: "POST",
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error?.message || "Unable to log the reminder.");
      }

      setMessage({ type: "success", text: "Reminder action logged." });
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
        variant="outlined"
        startIcon={<NotificationsActiveRoundedIcon />}
        onClick={handleSendReminder}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Sending..." : "Send reminder"}
      </Button>
    </Stack>
  );
}