import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function jsonData(data, status = 200) {
  return Response.json({ data }, { status });
}

export function jsonError(code, message, status = 400, details) {
  return Response.json(
    {
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}

export function assert(condition, status, code, message, details) {
  if (!condition) {
    throw new ApiError(status, code, message, details);
  }
}

export async function parseJson(request, schema) {
  let payload;

  try {
    payload = await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  return schema.parse(payload);
}

export function handleApiError(error) {
  if (error instanceof ApiError) {
    return jsonError(error.code, error.message, error.status, error.details);
  }

  if (error instanceof ZodError) {
    return jsonError(
      "VALIDATION_ERROR",
      "One or more fields failed validation.",
      400,
      error.flatten()
    );
  }

  if (error?.code === "P2002") {
    return jsonError("CONFLICT", "A record with these values already exists.", 409);
  }

  if (error?.code === "P2025") {
    return jsonError("NOT_FOUND", "The requested record could not be found.", 404);
  }

  console.error(error);
  return jsonError(
    "INTERNAL_SERVER_ERROR",
    "Something went wrong while processing the request.",
    500
  );
}

export async function withApiHandler(handler) {
  try {
    return await handler();
  } catch (error) {
    return handleApiError(error);
  }
}
