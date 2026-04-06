import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { requireEnv } from "@/lib/env";

let s3Client;

function getS3Client() {
  if (!s3Client) {
    s3Client = new S3Client({
      endpoint: requireEnv("B2_S3_ENDPOINT"),
      region: requireEnv("B2_REGION"),
      credentials: {
        accessKeyId: requireEnv("B2_ACCESS_KEY_ID"),
        secretAccessKey: requireEnv("B2_SECRET_ACCESS_KEY"),
      },
    });
  }

  return s3Client;
}

export function sanitizeFileName(fileName) {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildPolicyDocumentKey(policyId, versionId, fileName) {
  const safeName = sanitizeFileName(fileName || "document");
  return `policies/${policyId}/versions/${versionId}/${Date.now()}-${safeName}`;
}

export async function createPresignedUploadUrl({ key, contentType }) {
  const command = new PutObjectCommand({
    Bucket: requireEnv("B2_BUCKET"),
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(getS3Client(), command, {
    expiresIn: 60 * 10,
  });

  return {
    url,
    key,
    expiresIn: 60 * 10,
  };
}

export async function createPresignedDownloadUrl(key) {
  const command = new GetObjectCommand({
    Bucket: requireEnv("B2_BUCKET"),
    Key: key,
  });

  const url = await getSignedUrl(getS3Client(), command, {
    expiresIn: 60 * 10,
  });

  return {
    url,
    key,
    expiresIn: 60 * 10,
  };
}

export async function doesObjectExist(key) {
  try {
    await getS3Client().send(
      new HeadObjectCommand({
        Bucket: requireEnv("B2_BUCKET"),
        Key: key,
      })
    );

    return true;
  } catch (error) {
    const statusCode = error?.$metadata?.httpStatusCode;
    const errorName = error?.name || error?.Code;

    if (
      statusCode === 404 ||
      errorName === "NotFound" ||
      errorName === "NoSuchKey" ||
      errorName === "UnknownError"
    ) {
      return false;
    }

    throw error;
  }
}