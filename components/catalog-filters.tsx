"use client"

import type { Category, Producer } from "@/lib/types"
import { filtersActive, type Filters } from "@/lib/catalog-filters"

type Props = {
  producers: Producer[]
  categories: Category[]
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
  visibleCount: number
  totalCount: number
}

export function CatalogFilters({
  producers,
  categories,
  filters,
  onChange,
  visibleCount,
  totalCount,
}: Props) {
  const toggleProducer = (id: string) => {
    if (filters.producers.includes(id)) {
      onChange({ producers: filters.producers.filter((p) => p !== id) })
    } else {
      onChange({ producers: [...filters.producers, id] })
    }
  }

  const hasFilters = filtersActive(filters)

  return (
    <div className="space-y-7">
      {hasFilters && (
        <button
          onClick={() =>
            onChange({ producers: [], category: null, min: null, max: null, q: "" })
          }
          className="font-mono text-xs tracking-wider text-primary underline-offset-4 transition hover:underline"
        >
          CLEAR ALL FILTERS
        </button>
      )}

      <div>
        <h2 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
          Brand
        </h2>
        <div className="space-y-1.5">
          {producers.map((p) => {
            const checked = filters.producers.includes(p.id)
            return (
              <label
                key={p.id}
                className="group flex cursor-pointer items-center gap-2.5 text-sm"
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-[3px] border transition group-focus-within:border-primary ${
                    checked
                      ? "border-primary bg-primary/20 text-primary"
                      : "border-edge bg-surface text-transparent group-hover:border-primary/50"
                  }`}
                >
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="currentColor" aria-hidden>
                    <path d="M1.5 6.5 4.5 9.5l6-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleProducer(p.id)}
                  className="sr-only"
                />
                <span className={checked ? "text-foreground" : "text-zinc-400"}>
                  {p.name}
                </span>
              </label>
            )
          })}
          {producers.length === 0 && (
            <p className="text-xs text-muted">No producers yet</p>
          )}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
          Camera type
        </h2>
        <div className="flex flex-col gap-1.5">
          {categories.map((c) => {
            const active = filters.category === c.id
            return (
              <button
                key={c.id}
                onClick={() => onChange({ category: active ? null : c.id })}
                className={`rounded-md border px-3 py-1.5 text-left text-sm transition ${
                  active
                    ? "border-primary/60 bg-primary/10 text-primary"
                    : "border-edge text-zinc-400 hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {c.name}
              </button>
            )
          })}
          {categories.length === 0 && (
            <p className="text-xs text-muted">No categories yet</p>
          )}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
          Price (USD)
        </h2>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            step="any"
            placeholder="Min"
            aria-label="Minimum price"
            value={filters.min ?? ""}
            onChange={(e) =>
              onChange({ min: e.target.value === "" ? null : Number(e.target.value) })
            }
            className="w-full rounded-md border border-edge bg-surface px-3 py-2 text-sm outline-none transition focus:border-primary"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            min={0}
            step="any"
            placeholder="Max"
            aria-label="Maximum price"
            value={filters.max ?? ""}
            onChange={(e) =>
              onChange({ max: e.target.value === "" ? null : Number(e.target.value) })
            }
            className="w-full rounded-md border border-edge bg-surface px-3 py-2 text-sm outline-none transition focus:border-primary"
          />
        </div>
      </div>

      <div className="border-t border-edge pt-4 font-mono text-[11px] tracking-wider text-muted">
        {visibleCount} OF {totalCount} CAMERAS MATCH
      </div>
    </div>
  )
}