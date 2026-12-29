import { z } from "zod";
import { idSchema } from "@/lib/validators/vehicle";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = ["image/webp", "image/jpeg", "image/png"] as const;
export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

export const IMAGE_EXT_BY_TYPE: Record<AllowedImageType, string> = {
  "image/webp": ".webp",
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

export function hasAllowedImageExtension(key: string): boolean {
  return key.endsWith(".webp") || key.endsWith(".jpg") || key.endsWith(".png");
}

export const presignRequestSchema = z.object({
  vehicleId: idSchema,
  contentType: z.enum(ALLOWED_IMAGE_TYPES),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
});

export interface PresignedResponse {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  headers: Record<string, string>;
}

export const MAX_LOGO_BYTES = 1024 * 1024;

export const logoPresignSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_TYPES),
  size: z.number().int().positive().max(MAX_LOGO_BYTES),
});

export const MAX_HERO_BYTES = 2 * 1024 * 1024;

export const heroPresignSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_TYPES),
  size: z.number().int().positive().max(MAX_HERO_BYTES),
});

export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"] as const;
export type AllowedVideoType = (typeof ALLOWED_VIDEO_TYPES)[number];

export const VIDEO_EXT_BY_TYPE: Record<AllowedVideoType, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export function hasAllowedVideoExtension(key: string): boolean {
  return key.endsWith(".mp4") || key.endsWith(".webm") || key.endsWith(".mov");
}

export const MAX_VIDEO_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 10;

export const videoPresignSchema = z.object({
  vehicleId: idSchema,
  contentType: z.enum(ALLOWED_VIDEO_TYPES),
  size: z.number().int().positive().max(MAX_VIDEO_BYTES),
});
