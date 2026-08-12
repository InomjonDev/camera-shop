import { describe, expect, it } from "vitest"
import {
  applyDiscount,
  getNextTier,
  getTier,
  type Tier,
} from "./loyalty"

const TIERS: Tier[] = [
  { id: "bronze", name: "Bronze", min_spend: 0, discount_pct: 5 },
  { id: "silver", name: "Silver", min_spend: 100_000, discount_pct: 8 },
  { id: "gold", name: "Gold", min_spend: 500_000, discount_pct: 12 },
  { id: "platinum", name: "Platinum", min_spend: 1_000_000, discount_pct: 15 },
]

describe("loyalty", () => {
  it("returns Bronze below the second tier", () => {
    expect(getTier(0, TIERS)?.name).toBe("Bronze")
    expect(getTier(99_999, TIERS)?.name).toBe("Bronze")
  })

  it("returns tiers at boundaries", () => {
    expect(getTier(100_000, TIERS)?.name).toBe("Silver")
    expect(getTier(100_001, TIERS)?.name).toBe("Silver")
    expect(getTier(499_999, TIERS)?.name).toBe("Silver")
    expect(getTier(500_000, TIERS)?.name).toBe("Gold")
    expect(getTier(999_999, TIERS)?.name).toBe("Gold")
    expect(getTier(1_000_000, TIERS)?.name).toBe("Platinum")
    expect(getTier(1_000_000_001, TIERS)?.name).toBe("Platinum")
  })

  it("applies discount correctly in cents", () => {
    expect(applyDiscount(100_000, 5)).toEqual({
      discountPct: 5,
      discountCents: 5_000,
      totalCents: 95_000,
    })
    expect(applyDiscount(129_999, 8)).toEqual({
      discountPct: 8,
      discountCents: 10_400,
      totalCents: 119_599,
    })
  })

  it("clamps discount percentage between 0 and 100", () => {
    expect(applyDiscount(100_000, -5)).toEqual({
      discountPct: 0,
      discountCents: 0,
      totalCents: 100_000,
    })
    expect(applyDiscount(100_000, 101)).toEqual({
      discountPct: 100,
      discountCents: 100_000,
      totalCents: 0,
    })
  })

  it("identifies the next tier and gap", () => {
    expect(getNextTier(0, TIERS)).toEqual({ tier: TIERS[1], gapCents: 100_000 })
    expect(getNextTier(499_999, TIERS)?.tier.name).toBe("Gold")
    expect(getNextTier(499_999, TIERS)?.gapCents).toBe(1)
    expect(getNextTier(2_000_000, TIERS)).toBeNull()
  })

  it("handles empty tier lists and negative spend", () => {
    expect(getTier(0, [])).toBeNull()
    expect(getNextTier(100, [])).toBeNull()
    expect(getTier(-50, TIERS)).toBeNull()
    expect(getNextTier(-50, TIERS)?.tier.name).toBe("Bronze")
    expect(getNextTier(-50, TIERS)?.gapCents).toBe(50)
  })
})