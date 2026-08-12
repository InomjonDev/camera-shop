import type { Tier } from "@/lib/types"

export type { Tier }

export type DiscountResult = {
  discountPct: number
  discountCents: number
  totalCents: number
}

export function getTier(spendCents: number, tiers: Tier[]): Tier | null {
  const sorted = [...tiers].sort((a, b) => b.min_spend - a.min_spend)
  return sorted.find((t) => spendCents >= t.min_spend) ?? null
}

export function applyDiscount(
  subtotalCents: number,
  discountPct: number
): DiscountResult {
  const safePct = Math.max(0, Math.min(100, discountPct))
  const discountCents = Math.round((subtotalCents * safePct) / 100)
  return {
    discountPct: safePct,
    discountCents,
    totalCents: Math.max(0, subtotalCents - discountCents),
  }
}

export function getNextTier(
  spendCents: number,
  tiers: Tier[]
): { tier: Tier; gapCents: number } | null {
  const sorted = [...tiers].sort((a, b) => a.min_spend - b.min_spend)
  const next = sorted.find((t) => spendCents < t.min_spend)
  if (!next) return null
  return { tier: next, gapCents: next.min_spend - spendCents }
}