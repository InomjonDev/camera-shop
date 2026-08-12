const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export function formatUSD(cents: number): string {
  return usd.format(cents / 100)
}

export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100)
}
