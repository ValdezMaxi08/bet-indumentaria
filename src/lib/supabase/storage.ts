import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/env";

const PUBLIC_MARKER = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;

/**
 * Extrae el path interno dentro del bucket `product-images` a partir de una URL pública de Supabase.
 * Devuelve `null` si la URL no pertenece a este bucket.
 */
export function extractStoragePathFromPublicUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const idx = parsed.pathname.indexOf(PUBLIC_MARKER);
    if (idx === -1) return null;
    const rawPath = parsed.pathname.slice(idx + PUBLIC_MARKER.length);
    return rawPath ? decodeURIComponent(rawPath) : null;
  } catch {
    return null;
  }
}

/**
 * Extrae todos los paths válidos del bucket `product-images` desde una lista de URLs.
 */
export function extractStoragePathsFromUrls(urls: string[]): string[] {
  const unique = new Set<string>();
  for (const url of urls) {
    const path = extractStoragePathFromPublicUrl(url);
    if (path) unique.add(path);
  }
  return Array.from(unique);
}

/**
 * Genera una ruta limpia y única dentro del bucket `product-images`.
 */
export function buildStorageFilePath(
  slugBase: string,
  extension = "webp",
): string {
  const safeBase =
    slugBase
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "prenda";
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `products/${safeBase}/${Date.now()}-${randomSuffix}.${extension}`;
}

