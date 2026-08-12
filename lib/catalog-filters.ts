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