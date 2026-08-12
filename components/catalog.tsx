"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CatalogFilters } from "@/components/catalog-filters"
import { ProductCard } from "@/components/product-card"
import type { Category, Producer, Product } from "@/lib/types"
import {
  SORTS,
  filtersActive,
  parseFilters,
  toSearch,
  type Filters,
  type SortValue,
} from "@/lib/catalog-filters"

interface CatalogProps {
  products: Product[]
  producers: Producer[]
  categories: Category[]
  initialSearch: string
}

export function Catalog({ products, producers, categories, initialSearch }: CatalogProps) {
  const [filters, setFilters] = useState<Filters>(() => parseFilters(initialSearch))
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Filters are applied instantly client-side; the URL is kept in sync with a
  // plain history.replaceState so no server round-trip happens per keystroke.
  // The popstate listener below keeps back/forward navigation working.
  useEffect(() => {
    const onPop = () => setFilters(parseFilters(window.location.search))
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  useEffect(() => {
    const nextUrl = toSearch(filters)
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, "", nextUrl)
    }
  }, [filters])

  const apply = (patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  const resetFilters = () =>
    apply({ producers: [], category: null, min: null, max: null, q: "" })

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase()
    const match = (p: Product) => {
      if (filters.producers.length > 0 && (!p.producer_id || !filters.producers.includes(p.producer_id))) return false
      if (filters.category && p.category_id !== filters.category) return false
      if (filters.min !== null && p.price_cents < filters.min * 100) return false
      if (filters.max !== null && p.price_cents > filters.max * 100) return false
      if (q) {
        const haystack = `${p.name} ${p.description ?? ""} ${p.producer?.name ?? ""} ${p.category?.name ?? ""}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    }
    const list = products.filter(match)
    if (filters.sort === "price-asc") list.sort((a, b) => a.price_cents - b.price_cents)
    else if (filters.sort === "price-desc") list.sort((a, b) => b.price_cents - a.price_cents)
    else list.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return list
  }, [products, filters])

  const hasFilters = filtersActive(filters)

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
      <aside className={mobileFiltersOpen ? "block" : "hidden md:block"}>
        <CatalogFilters
          producers={producers}
          categories={categories}
          filters={filters}
          onChange={apply}
          visibleCount={filtered.length}
          totalCount={products.length}
        />
      </aside>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 basis-40">
            <input
              type="search"
              value={filters.q}
              onChange={(e) => apply({ q: e.target.value })}
              aria-label="Search cameras"
              placeholder="Search cameras, NVRs…"
              className="w-full rounded-md border border-edge bg-surface px-3 py-2 pr-8 text-sm text-foreground outline-none transition focus:border-primary"
            />
            {filters.q && (
              <button
                onClick={() => apply({ q: "" })}
                className="absolute right-1 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-xs text-muted transition hover:text-foreground"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
          <select
            value={filters.sort}
            onChange={(e) => apply({ sort: e.target.value as SortValue })}
            aria-label="Sort products"
            className="rounded-md border border-edge bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setMobileFiltersOpen((v) => !v)
            }}
            aria-expanded={mobileFiltersOpen}
            className="rounded-md border border-edge bg-surface px-3 py-2 font-mono text-xs uppercase tracking-wider text-muted transition hover:border-primary/50 hover:text-primary md:hidden"
          >
            {mobileFiltersOpen ? "Hide filters" : "Filters"}
          </button>
          <span className="font-mono text-xs text-muted">
            {String(filtered.length).padStart(2, "0")}/{String(products.length).padStart(2, "0")} CH
          </span>
        </div>

        <motion.div
          className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="col-span-full rounded-md border border-edge bg-surface px-4 py-14 text-center">
              <p className="text-sm text-muted">No cameras match those filters.</p>
              {hasFilters && (
                <button
                  onClick={resetFilters}
                  className="mt-3 rounded-md border border-edge px-3 py-1.5 text-sm text-primary transition hover:border-primary"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}