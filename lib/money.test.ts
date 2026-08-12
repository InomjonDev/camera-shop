import { describe, expect, it } from "vitest"
import { dollarsToCents, formatUSD } from "./money"

describe("money", () => {
  it("formats cents as USD", () => {
    expect(formatUSD(0)).toBe("$0.00")
    expect(formatUSD(1299)).toBe("$12.99")
    expect(formatUSD(123456)).toBe("$1,234.56")
  })

  it("converts dollars to cents with rounding", () => {
    expect(dollarsToCents(0)).toBe(0)
    expect(dollarsToCents(12.99)).toBe(1299)
    expect(dollarsToCents(12.995)).toBe(1300)
    expect(dollarsToCents(-5)).toBe(-500)
  })
})