"use client";

import { startTransition, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import UploadRoundedIcon from "@mui/icons-material/UploadRounded";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { formatBytes } from "@/lib/date";

export default function DocumentUploader({ policyId, versionId, documentName, documentSize }) {
  const inputRef = useRef(null);
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsUploading(true);
    setMessage(null);

    try {
      const presignResponse = await fetch("/api/storage/presign-upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          policyId,
          versionId,
          fileName: file.name,
          contentType: file.type || "application/octet-stream",
          fileSize: file.size,
        }),
      });

      const presignPayload = await presignResponse.json();

      if (!presignResponse.ok) {
        throw new Error(
          presignPayload.error?.message || "Unable to create an upload URL."
        );
      }

      const uploadResponse = await fetch(presignPayload.data.url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("The document upload failed.");
      }

      const attachResponse = await fetch(`/api/versions/${versionId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          documentKey: presignPayload.data.key,
          documentName: file.name,
          documentMime: file.type || "application/octet-stream",
          documentSize: file.size,
        }),
      });

      const attachPayload = await attachResponse.json();

      if (!attachResponse.ok) {
        throw new Error(
          attachPayload.error?.message || "The document metadata could not be saved."
        );
      }

      setMessage({ type: "success", text: "Document uploaded successfully." });
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  return (
    <Stack spacing={1.5}>
      {message ? <Alert severity={message.type}>{message.text}</Alert> : null}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        alignItems={{ xs: "flex-start", sm: "center" }}
      >
        <input
          ref={inputRef}
          hidden
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleFileChange}
        />
        <Button
          variant="outlined"
          startIcon={<UploadRoundedIcon />}
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
        >
          {isUploading ? "Uploading..." : documentName ? "Replace document" : "Upload document"}
        </Button>
        <Typography variant="body2" color="text.secondary">
          {documentName
            ? `${documentName}${documentSize ? ` (${formatBytes(documentSize)})` : ""}`
            : "No document attached yet."}
        </Typography>
      </Stack>
    </Stack>
  );
}