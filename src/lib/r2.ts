import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

const ALLOWED_ATTACHMENT_TYPES = {
  ...ALLOWED_TYPES,
  "application/pdf": "pdf",
} as const;

export type AllowedPhotoContentType = keyof typeof ALLOWED_TYPES;
export type AllowedAttachmentContentType = keyof typeof ALLOWED_ATTACHMENT_TYPES;

const MAX_BYTES = 5 * 1024 * 1024;
const KEY_PREFIX = "registrations/";
const ATTACHMENT_PREFIX = "registration-files/";

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} no está configurada.`);
  return value;
}

export function r2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET,
  );
}

function getR2Client(): S3Client {
  const accountId = requiredEnv("R2_ACCOUNT_ID");
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requiredEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv("R2_SECRET_ACCESS_KEY"),
    },
  });
}

export function isAllowedPhotoContentType(value: string): value is AllowedPhotoContentType {
  return value in ALLOWED_TYPES;
}

export function validateRegistrationPhotoKey(key: string): boolean {
  return /^registrations\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(
    key.trim(),
  );
}

export function buildRegistrationPhotoKey(contentType: AllowedPhotoContentType): string {
  return `${KEY_PREFIX}${randomUUID()}.${ALLOWED_TYPES[contentType]}`;
}

export async function createRegistrationPhotoUploadUrl(input: {
  contentType: string;
  contentLength: number;
}): Promise<{ uploadUrl: string; key: string; maxBytes: number }> {
  if (!r2Configured()) {
    throw new Error("Cloudflare R2 no está configurado.");
  }
  if (!isAllowedPhotoContentType(input.contentType)) {
    throw new Error("Formato no permitido. Usa JPG, PNG o WebP.");
  }
  if (!Number.isFinite(input.contentLength) || input.contentLength <= 0) {
    throw new Error("El tamaño del archivo no es válido.");
  }
  if (input.contentLength > MAX_BYTES) {
    throw new Error("La foto no puede superar 5 MB.");
  }

  const key = buildRegistrationPhotoKey(input.contentType);
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: requiredEnv("R2_BUCKET"),
    Key: key,
    ContentType: input.contentType,
  });
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 60 * 5 });
  return { uploadUrl, key, maxBytes: MAX_BYTES };
}

export async function getRegistrationPhotoSignedUrl(
  key: string,
  expiresInSeconds = 60 * 60 * 24 * 7,
): Promise<string | null> {
  if (!r2Configured() || !validateRegistrationPhotoKey(key)) return null;
  const client = getR2Client();
  const command = new GetObjectCommand({
    Bucket: requiredEnv("R2_BUCKET"),
    Key: key,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

export async function getRegistrationAttachmentSignedUrl(
  key: string,
  expiresInSeconds = 60 * 60 * 24 * 7,
): Promise<string | null> {
  if (!r2Configured() || !validateRegistrationAttachmentKey(key)) return null;
  const client = getR2Client();
  const command = new GetObjectCommand({
    Bucket: requiredEnv("R2_BUCKET"),
    Key: key,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

/** URL pública permanente si hay R2_PUBLIC_BASE_URL; si no, URL firmada temporal. */
export async function resolveRegistrationFileUrl(key: string | null | undefined): Promise<string> {
  const value = String(key ?? "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  const publicBase = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, "");
  if (publicBase && (validateRegistrationPhotoKey(value) || validateRegistrationAttachmentKey(value))) {
    return `${publicBase}/${value}`;
  }
  if (validateRegistrationPhotoKey(value)) {
    return (await getRegistrationPhotoSignedUrl(value)) ?? value;
  }
  if (validateRegistrationAttachmentKey(value)) {
    return (await getRegistrationAttachmentSignedUrl(value)) ?? value;
  }
  return value;
}

export async function getRegistrationPhotoBytes(
  key: string,
): Promise<{ bytes: Buffer; contentType: string; filename: string } | null> {
  if (!r2Configured() || !validateRegistrationPhotoKey(key)) return null;
  const client = getR2Client();
  const result = await client.send(
    new GetObjectCommand({
      Bucket: requiredEnv("R2_BUCKET"),
      Key: key,
    }),
  );
  if (!result.Body) return null;
  const bytes = Buffer.from(await result.Body.transformToByteArray());
  const ext = key.split(".").pop()?.toLowerCase() ?? "jpg";
  const contentType =
    result.ContentType ||
    (ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg");
  return { bytes, contentType, filename: `foto-participante.${ext}` };
}

export function isAllowedAttachmentContentType(
  value: string,
): value is AllowedAttachmentContentType {
  return value in ALLOWED_ATTACHMENT_TYPES;
}

export function validateRegistrationAttachmentKey(key: string): boolean {
  return /^registration-files\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$/i.test(
    key.trim(),
  );
}

export function buildRegistrationAttachmentKey(contentType: AllowedAttachmentContentType): string {
  return `${ATTACHMENT_PREFIX}${randomUUID()}.${ALLOWED_ATTACHMENT_TYPES[contentType]}`;
}

export async function createRegistrationAttachmentUploadUrl(input: {
  contentType: string;
  contentLength: number;
}): Promise<{ uploadUrl: string; key: string; maxBytes: number }> {
  if (!r2Configured()) {
    throw new Error("Cloudflare R2 no está configurado.");
  }
  if (!isAllowedAttachmentContentType(input.contentType)) {
    throw new Error("Formato no permitido. Usa PDF, JPG, PNG o WebP.");
  }
  if (!Number.isFinite(input.contentLength) || input.contentLength <= 0) {
    throw new Error("El tamaño del archivo no es válido.");
  }
  if (input.contentLength > MAX_BYTES) {
    throw new Error("El archivo no puede superar 5 MB.");
  }

  const key = buildRegistrationAttachmentKey(input.contentType);
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: requiredEnv("R2_BUCKET"),
    Key: key,
    ContentType: input.contentType,
  });
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 60 * 5 });
  return { uploadUrl, key, maxBytes: MAX_BYTES };
}

export { MAX_BYTES as REGISTRATION_PHOTO_MAX_BYTES, MAX_BYTES as REGISTRATION_ATTACHMENT_MAX_BYTES };
