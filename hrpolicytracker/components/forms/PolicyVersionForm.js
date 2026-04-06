"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  TextField,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { toDateInputValue } from "@/lib/date";
import { versionFormSchema } from "@/lib/validators";

export default function PolicyVersionForm({ version }) {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(versionFormSchema),
    defaultValues: {
      versionNumber: version.versionNumber,
      effectiveDate: toDateInputValue(version.effectiveDate),
      lastReviewDate: toDateInputValue(version.lastReviewDate),
      nextReviewDate: toDateInputValue(version.nextReviewDate),
      changeSummary: version.changeSummary || "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");

    const response = await fetch(`/api/versions/${version.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const payload = await response.json();

    if (!response.ok) {
      setFormError(payload.error?.message || "Unable to save the version.");
      return;
    }

    router.refresh();
  });

  return (
    <Card>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={onSubmit}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Version"
                fullWidth
                error={Boolean(errors.versionNumber)}
                helperText={errors.versionNumber?.message}
                {...register("versionNumber")}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Effective date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors.effectiveDate)}
                helperText={errors.effectiveDate?.message}
                {...register("effectiveDate")}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Next review date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors.nextReviewDate)}
                helperText={errors.nextReviewDate?.message}
                {...register("nextReviewDate")}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Last review date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors.lastReviewDate)}
                helperText={errors.lastReviewDate?.message}
                {...register("lastReviewDate")}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                label="Change summary"
                fullWidth
                multiline
                minRows={4}
                error={Boolean(errors.changeSummary)}
                helperText={errors.changeSummary?.message}
                {...register("changeSummary")}
              />
            </Grid>
          </Grid>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save draft"}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
