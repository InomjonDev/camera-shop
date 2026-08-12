import type { Product } from "@/lib/types"

/** Raw shape returned by the catalog query in `app/page.tsx` (string-based
 * select, so joins are inferred loosely by Supabase's generated types). */
export type CatalogRowRaw = {
  id: string
  name: string
  description: string
  price_cents: number
  image_url: string | null
  category_id: string | null
  producer_id: string | null
  stock: number
  created_at: string
  producer: { name: string } | { name: string }[] | null
  category: { name: string } | { name: string }[] | null
  product_images: { url: string; position: number }[] | null
}

function firstOrNull(v: { name: string } | { name: string }[] | null) {
  if (v === null) return null
  return Array.isArray(v) ? (v[0] ?? null) : v
}

function firstImageUrl(images: { url: string; position: number }[] | null): string | null {
  if (!images || images.length === 0) return null
  const sorted = [...images].sort((a, b) => a.position - b.position)
  return sorted[0]?.url ?? null
}

/** Normalize raw catalog rows into the domain `Product` type. The query only
 * fetches active products, so `active` is safe to set true at the boundary. */
export function normalizeProducts(rows: CatalogRowRaw[]): Product[] {
  return rows.map((row) => ({
    ...row,
    active: true,
    producer: firstOrNull(row.producer),
    category: firstOrNull(row.category),
    image_url: firstImageUrl(row.product_images) ?? row.image_url,
  }))
}