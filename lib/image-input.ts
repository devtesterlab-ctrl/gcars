import imageCompression from "browser-image-compression";
import { ALLOWED_IMAGE_TYPES, type AllowedImageType } from "@/lib/validators/upload";

/** Utilidades de entrada de imágenes (solo navegador). Convierte las fotos HEIC/HEIF del iPhone a JPEG. */

/** GIF transparente de 1x1: se usa como vista previa mientras una foto HEIC todavía no se puede mostrar. */
export const TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** En Windows y en Chrome una foto HEIC suele llegar sin tipo MIME, por eso también se mira la extensión. */
export function isHeicFile(file: File): boolean {
  return /\.(heic|heif)$/i.test(file.name) || /^image\/hei[cf]$/i.test(file.type);
}

/**
 * Devuelve el mismo archivo si no es HEIC. Si lo es, lo convierte a JPEG en el navegador
 * (la librería se descarga recién en ese momento, así no pesa en el resto de la app).
 */
export async function normalizeImageFile(file: File): Promise<File> {
  if (!isHeicFile(file)) return file;

  try {
    const { heicTo } = (await import("heic-to")) as unknown as {
      heicTo: (options: { blob: Blob; type: string; quality?: number }) => Promise<Blob>;
    };
    const blob = await heicTo({ blob: file, type: "image/jpeg", quality: 0.92 });
    return new File([blob], `${file.name.replace(/\.hei[cf]$/i, "")}.jpg`, { type: "image/jpeg" });
  } catch (error) {
    console.error("[heic] No se pudo convertir", error);
    throw new Error(
      "No pudimos leer esta foto del iPhone (HEIC). Probá compartirla como JPG, o en el iPhone elegí Ajustes > Cámara > Formatos > Más compatible.",
    );
  }
}

let webpEncodeSupported: boolean | null = null;

/** Detecta si el canvas del navegador puede codificar WebP (en iOS Safari devuelve false y cae a PNG). */
export function canEncodeWebp(): boolean {
  if (webpEncodeSupported !== null) return webpEncodeSupported;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    webpEncodeSupported = canvas.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    webpEncodeSupported = false;
  }
  return webpEncodeSupported;
}

function isAllowedImageType(type: string): type is AllowedImageType {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(type);
}

export interface CompressImageOptions {
  maxWidthOrHeight: number;
  initialQuality: number;
  maxSizeMB: number;
  maxBytes: number;
  /** En navegadores sin WebP (iOS Safari), intenta PNG primero (ideal para logos) y cae a JPEG si excede maxBytes. */
  preferPngFallback?: boolean;
  /** Se llama con el archivo normalizado (útil para actualizar preview cuando era HEIC). */
  onNormalized?: (normalized: File) => void;
}

/**
 * Normaliza HEIC si hace falta y comprime la imagen a WebP cuando el navegador lo soporta,
 * o a JPEG/PNG en navegadores como iOS Safari que no codifican WebP en canvas.
 */
export async function compressImageWithFallback(
  file: File,
  options: CompressImageOptions,
): Promise<{ file: File; contentType: AllowedImageType }> {
  const normalized = await normalizeImageFile(file);
  options.onNormalized?.(normalized);

  const primaryType: AllowedImageType = canEncodeWebp()
    ? "image/webp"
    : options.preferPngFallback
      ? "image/png"
      : "image/jpeg";

  let compressed = await imageCompression(normalized, {
    maxWidthOrHeight: options.maxWidthOrHeight,
    initialQuality: options.initialQuality,
    fileType: primaryType,
    maxSizeMB: options.maxSizeMB,
    useWebWorker: true,
  });

  if (!isAllowedImageType(compressed.type) || (compressed.size > options.maxBytes && compressed.type !== "image/jpeg")) {
    compressed = await imageCompression(normalized, {
      maxWidthOrHeight: options.maxWidthOrHeight,
      initialQuality: options.initialQuality,
      fileType: "image/jpeg",
      maxSizeMB: options.maxSizeMB,
      useWebWorker: true,
    });
  }

  if (!isAllowedImageType(compressed.type)) {
    throw new Error("Tu navegador no pudo procesar esta imagen");
  }

  if (compressed.size > options.maxBytes) {
    throw new Error("La imagen sigue siendo demasiado pesada");
  }

  return { file: compressed, contentType: compressed.type };
}
