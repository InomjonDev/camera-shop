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
}

function firstOrNull(v: { name: string } | { name: string }[] | null) {
  if (v === null) return null
  return Array.isArray(v) ? (v[0] ?? null) : v
}

/** Normalize raw catalog rows into the domain `Product` type. The query only
 * fetches active products, so `active` is safe to set true at the boundary. */
export function normalizeProducts(rows: CatalogRowRaw[]): Product[] {
  return rows.map((row) => ({
    ...row,
    active: true,
    producer: firstOrNull(row.producer),
    category: firstOrNull(row.category),
  }))
}