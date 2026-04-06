"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { Controller, useForm, useWatch } from "react-hook-form";
import { policyFormSchema } from "@/lib/validators";

function toOwnerValue(value) {
  return value || "";
}

export default function PolicyForm({
  mode = "create",
  policyId,
  owners,
  departmentOptions,
  initialValues,
}) {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(policyFormSchema),
    defaultValues: {
      title: initialValues?.title || "",
      category: initialValues?.category || "",
      description: initialValues?.description || "",
      ownerUserId: initialValues?.ownerUserId || null,
      status: initialValues?.status || "ACTIVE",
      tags: initialValues?.tags || [],
      visibility: initialValues?.visibility || "ALL_EMPLOYEES",
      restrictedToDepartments: initialValues?.restrictedToDepartments || [],
    },
  });

  const visibility = useWatch({
    control,
    name: "visibility",
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");

    const response = await fetch(
      mode === "create" ? "/api/policies" : `/api/policies/${policyId}`,
      {
        method: mode === "create" ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          ownerUserId: values.ownerUserId || null,
        }),
      }
    );

    const payload = await response.json();

    if (!response.ok) {
      setFormError(payload.error?.message || "Unable to save the policy.");
      return;
    }

    const nextPolicyId = payload.data.id || policyId;
    router.push(`/admin/policies/${nextPolicyId}`);
    router.refresh();
  });

  return (
    <Card>
      <CardContent>
        <Stack component="form" spacing={3} onSubmit={onSubmit}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                label="Policy title"
                fullWidth
                error={Boolean(errors.title)}
                helperText={errors.title?.message}
                {...register("title")}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Category"
                fullWidth
                error={Boolean(errors.category)}
                helperText={errors.category?.message}
                {...register("category")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Description"
                fullWidth
                multiline
                minRows={4}
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
                {...register("description")}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name="ownerUserId"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    fullWidth
                    label="Owner"
                    value={toOwnerValue(field.value)}
                    onChange={(event) =>
                      field.onChange(event.target.value || null)
                    }
                  >
                    <MenuItem value="">Unassigned</MenuItem>
                    {owners.map((owner) => (
                      <MenuItem key={owner.id} value={owner.id}>
                        {owner.name || owner.email} · {owner.role}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField select fullWidth label="Status" {...field}>
                    <MenuItem value="ACTIVE">Active</MenuItem>
                    <MenuItem value="ARCHIVED">Archived</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <Controller
                name="visibility"
                control={control}
                render={({ field }) => (
                  <TextField select fullWidth label="Visibility" {...field}>
                    <MenuItem value="ALL_EMPLOYEES">All employees</MenuItem>
                    <MenuItem value="RESTRICTED">Restricted</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name="tags"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    multiple
                    freeSolo
                    options={[]}
                    value={field.value || []}
                    onChange={(_, value) => field.onChange(value)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Tags"
                        error={Boolean(errors.tags)}
                        helperText={
                          errors.tags?.message || "Press Enter to add each tag."
                        }
                      />
                    )}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name="restrictedToDepartments"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    multiple
                    freeSolo
                    options={departmentOptions}
                    value={field.value || []}
                    disabled={visibility !== "RESTRICTED"}
                    onChange={(_, value) => field.onChange(value)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Restricted departments"
                        error={Boolean(errors.restrictedToDepartments)}
                        helperText={
                          errors.restrictedToDepartments?.message ||
                          "Choose one or more departments when visibility is restricted."
                        }
                      />
                    )}
                  />
                )}
              />
            </Grid>
          </Grid>
          <Box>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting
                ? mode === "create"
                  ? "Creating..."
                  : "Saving..."
                : mode === "create"
                  ? "Create policy"
                  : "Save changes"}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}


