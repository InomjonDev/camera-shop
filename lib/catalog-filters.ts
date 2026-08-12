import type { Product } from "@/lib/types"

export const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const

export type SortValue = (typeof SORTS)[number]["value"]

export type Filters = {
  producers: string[]
  category: string | null
  min: number | null
  max: number | null
  q: string
  sort: SortValue
}

export const DEFAULT_FILTERS: Filters = {
  producers: [],
  category: null,
  min: null,
  max: null,
  q: "",
  sort: "newest",
}

export function filtersActive(f: Filters): boolean {
  return (
    f.producers.length > 0 ||
    f.category !== null ||
    f.min !== null ||
    f.max !== null ||
    f.q !== ""
  )
}

export function parseFilters(search: string): Filters {
  const params = new URLSearchParams(search)
  const get = (k: string) => params.get(k) ?? undefined

  const producerRaw = get("producer") ?? ""
  const producers = producerRaw
    ? producerRaw.split(",").map((p) => p.trim()).filter(Boolean)
    : []

  const categoryRaw = get("category")

  const parseNum = (raw: string | undefined) => {
    if (raw === undefined || raw === "") return null
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? n : null
  }

  const sort = get("sort")
  return {
    ...DEFAULT_FILTERS,
    producers,
    category: categoryRaw ? categoryRaw : null,
    min: parseNum(get("min")),
    max: parseNum(get("max")),
    q: (get("q") ?? "").trim(),
    sort: SORTS.some((s) => s.value === sort) ? (sort as SortValue) : "newest",
  }
}

export function toSearch(f: Filters): string {
  const params = new URLSearchParams()
  if (f.producers.length > 0) params.set("producer", f.producers.join(","))
  if (f.category) params.set("category", f.category)
  if (f.min !== null) params.set("min", String(f.min))
  if (f.max !== null) params.set("max", String(f.max))
  if (f.q) params.set("q", f.q)
  if (f.sort !== "newest") params.set("sort", f.sort)
  const s = params.toString()
  return s ? `/?${s}` : "/"
}

/** Coerce a raw price input to a nullable number; empty/invalid stays null. */
export function priceFromInput(value: string): number | null {
  if (value === "") return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function matchesFilters(p: Product, f: Filters): boolean {
  if (f.producers.length > 0 && (!p.producer_id || !f.producers.includes(p.producer_id)))
    return false
  if (f.category && p.category_id !== f.category) return false
  if (f.min !== null && p.price_cents < f.min * 100) return false
  if (f.max !== null && p.price_cents > f.max * 100) return false
  if (f.q) {
    const q = f.q.toLowerCase()
    const haystack = `${p.name} ${p.description ?? ""} ${p.producer?.name ?? ""} ${p.category?.name ?? ""}`.toLowerCase()
    if (!haystack.includes(q)) return false
  }
  return true
}

/** Pure filter + sort. Never mutates the input array. */
export function applyFilters(products: Product[], f: Filters): Product[] {
  const list = products.filter((p) => matchesFilters(p, f))
  if (f.sort === "price-asc") list.sort((a, b) => a.price_cents - b.price_cents)
  else if (f.sort === "price-desc") list.sort((a, b) => b.price_cents - a.price_cents)
  else list.sort((a, b) => b.created_at.localeCompare(a.created_at))
  return list
}