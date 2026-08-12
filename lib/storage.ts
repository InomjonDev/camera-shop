import { getSupabaseEnv } from "./supabase/env"

export const PRODUCT_IMAGES_BUCKET = "product-images"

// Keep under Vercel's ~4.5MB request body limit for route handlers and the
// bucket's file_size_limit (5MB) in 0005_product_images_storage.sql.
export const PRODUCT_IMAGES_MAX_BYTES = 4 * 1024 * 1024

export const PRODUCT_IMAGES_MAX_COUNT = 8

// Must stay in sync with the bucket's allowed_mime_types (migration 0005).
export const PRODUCT_IMAGES_ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
}

export function isProductImageType(mime: string | null | undefined): boolean {
  return mime !== null && mime !== undefined && mime in PRODUCT_IMAGES_ALLOWED_TYPES
}

/** Extract the storage object path from a public product-image URL, or null
 * when the URL doesn't live in the product-images bucket. */
export function storagePathFromUrl(
  url: string | null | undefined,
  bucketBaseUrl: string = `${getSupabaseEnv().url}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`
): string | null {
  if (!url) return null
  const cleanUrl = url.split("?")[0].split("#")[0]
  if (!cleanUrl.startsWith(bucketBaseUrl)) return null
  const path = decodeURIComponent(cleanUrl.slice(bucketBaseUrl.length))
  if (!path || path.includes("..")) return null
  return path
}