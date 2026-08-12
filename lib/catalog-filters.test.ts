import { describe, expect, it } from "vitest"
import {
  DEFAULT_FILTERS,
  filtersActive,
  parseFilters,
  toSearch,
} from "./catalog-filters"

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
})