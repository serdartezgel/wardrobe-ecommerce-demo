import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { RequestError } from "@/lib/config/http-errors";

const requiredR2Env = [
  "R2_ENDPOINT",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
  "R2_PUBLIC_URL",
] as const;

function getR2Env() {
  const missing = requiredR2Env.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new RequestError(400, "R2 storage is not configured.");
  }

  return {
    endpoint: process.env.R2_ENDPOINT!,
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    bucketName: process.env.R2_BUCKET_NAME!,
    publicUrl: process.env.R2_PUBLIC_URL!,
  };
}

function createR2Client() {
  const env = getR2Env();

  return new S3Client({
    region: "auto",
    endpoint: env.endpoint,
    credentials: {
      accessKeyId: env.accessKeyId,
      secretAccessKey: env.secretAccessKey,
    },
  });
}

export async function uploadToR2(
  key: string,
  body: Buffer | Uint8Array,
  contentType: string
): Promise<string> {
  const env = getR2Env();
  const r2 = createR2Client();

  await r2.send(
    new PutObjectCommand({
      Bucket: env.bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );

  return `${env.publicUrl}/${key}`;
}

export function getR2KeyFromPublicUrl(
  url: string | null | undefined
): string | null {
  const publicUrl = process.env.R2_PUBLIC_URL;

  if (!url || !publicUrl) return null;

  try {
    const base = new URL(publicUrl);
    const current = new URL(url);

    if (current.origin !== base.origin) return null;

    const basePath = base.pathname.replace(/\/$/, "");
    const expectedPrefix = basePath ? `${basePath}/` : "/";

    if (!current.pathname.startsWith(expectedPrefix)) return null;

    const key = current.pathname.slice(expectedPrefix.length);
    return key ? decodeURIComponent(key) : null;
  } catch {
    return null;
  }
}

export async function deleteFromR2(key: string): Promise<void> {
  const env = getR2Env();
  const r2 = createR2Client();

  await r2.send(
    new DeleteObjectCommand({
      Bucket: env.bucketName,
      Key: key,
    })
  );
}

export async function getPresignedUrl(
  key: string,
  expiresIn = 3600
): Promise<string> {
  const env = getR2Env();
  const r2 = createR2Client();

  return getSignedUrl(
    r2,
    new GetObjectCommand({ Bucket: env.bucketName, Key: key }),
    { expiresIn }
  );
}
