import { describe, expect, it } from "vitest"
import {
  DEFAULT_FILTERS,
  applyFilters,
  filtersActive,
  parseFilters,
  priceFromInput,
  toSearch,
} from "./catalog-filters"
import type { Product } from "./types"

const makeProduct = (overrides: Partial<Product>): Product => ({
  id: "p1",
  name: "Cam",
  description: "desc",
  price_cents: 10000,
  image_url: null,
  category_id: "cat-1",
  producer_id: "prod-1",
  stock: 5,
  active: true,
  created_at: "2026-08-01T00:00:00Z",
  category: { name: "IP" },
  producer: { name: "Hikvision" },
  ...overrides,
})

describe("catalog filters", () => {
  it("parses empty and malformed queries to defaults", () => {
    expect(parseFilters("")).toEqual(DEFAULT_FILTERS)
    expect(parseFilters("?sort=bogus&min=&max=&category=&producer=")).toEqual(
      DEFAULT_FILTERS
    )
  })

  it("parses filters from the query string", () => {
    const f = parseFilters(
      "?producer=Canon,+Sony&category=lenses&min=50&max=1000&q=zoom&sort=price-asc"
    )
    expect(f.producers).toEqual(["Canon", "Sony"])
    expect(f.category).toBe("lenses")
    expect(f.min).toBe(50)
    expect(f.max).toBe(1000)
    expect(f.q).toBe("zoom")
    expect(f.sort).toBe("price-asc")
  })

  it("ignores invalid numeric filters and empty producers", () => {
    const f = parseFilters("?min=abc&max=-5&category=&producer= , ,")
    expect(f.min).toBeNull()
    expect(f.max).toBeNull()
    expect(f.category).toBeNull()
    expect(f.producers).toEqual([])
  })

  it("round-trips through toSearch", () => {
    const q = "?producer=Canon&min=50&sort=price-asc"
    expect(toSearch(parseFilters(q))).toBe("/" + q)
    expect(toSearch(DEFAULT_FILTERS)).toBe("/")
  })

  it("detects active filters", () => {
    expect(filtersActive(DEFAULT_FILTERS)).toBe(false)
    expect(filtersActive({ ...DEFAULT_FILTERS, q: "lens" })).toBe(true)
    expect(filtersActive({ ...DEFAULT_FILTERS, producers: ["Sony"] })).toBe(true)
    expect(filtersActive({ ...DEFAULT_FILTERS, min: 0 })).toBe(true)
    expect(filtersActive({ ...DEFAULT_FILTERS, sort: "price-asc" })).toBe(false)
  })

  it("only accepts known sort values", () => {
    expect(parseFilters("?sort=newest").sort).toBe("newest")
    expect(parseFilters("?sort=price-desc").sort).toBe("price-desc")
    expect(parseFilters("?sort=bogus").sort).toBe("newest")
    expect(parseFilters("?sort=").sort).toBe("newest")
  })

  it("priceFromInput tolerates empty and malformed values", () => {
    expect(priceFromInput("")).toBeNull()
    expect(priceFromInput("abc")).toBeNull()
    expect(priceFromInput("-5")).toBeNull()
    expect(priceFromInput("NaN")).toBeNull()
    expect(priceFromInput("5")).toBe(5)
    expect(priceFromInput("5.")).toBe(5)
  })

  it("filters by producer, category, price and query", () => {
    const products = [
      makeProduct({ id: "a", name: "Dome Pro", producer_id: "hik", category_id: "dome", price_cents: 5000 }),
      makeProduct({ id: "b", name: "Bullet 4K", producer_id: "dahua", category_id: "bullet", price_cents: 15000 }),
      makeProduct({ id: "c", name: "NVR 16ch", producer_id: "hik", category_id: "nvr", price_cents: 25000 }),
    ]
    const result = applyFilters(products, {
      ...DEFAULT_FILTERS,
      producers: ["hik"],
      category: "nvr",
      min: 100,
      max: 300,
      q: "nvr",
    })
    expect(result.map((p) => p.id)).toEqual(["c"])
  })

  it("sorts without mutating the input", () => {
    const products = [
      makeProduct({ id: "a", price_cents: 5000, created_at: "2026-01-01T00:00:00Z" }),
      makeProduct({ id: "b", price_cents: 15000, created_at: "2026-06-01T00:00:00Z" }),
      makeProduct({ id: "c", price_cents: 10000, created_at: "2026-03-01T00:00:00Z" }),
    ]
    expect(applyFilters(products, { ...DEFAULT_FILTERS, sort: "price-asc" }).map((p) => p.id)).toEqual(["a", "c", "b"])
    expect(applyFilters(products, { ...DEFAULT_FILTERS, sort: "price-desc" }).map((p) => p.id)).toEqual(["b", "c", "a"])
    expect(applyFilters(products, { ...DEFAULT_FILTERS, sort: "newest" }).map((p) => p.id)).toEqual(["b", "c", "a"])
    expect(products.map((p) => p.id)).toEqual(["a", "b", "c"])
  })
})