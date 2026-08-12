import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getCustomerByUserId, getOrCreateCustomer, getTiers } from "@/lib/db"
import { getNextTier, getTier } from "@/lib/loyalty"
import { formatUSD } from "@/lib/money"
import { PageTransition } from "@/components/page-transition"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Loyalty",
  description: "Track your loyalty tier and discounts at Sentinel Security.",
}

function previousMin(
  target: { tier: { min_spend: number } },
  all: { min_spend: number }[]
) {
  return Math.max(
    0,
    ...all.map((t) => t.min_spend).filter((m) => m < target.tier.min_spend)
  )
}

export default async function LoyaltyPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  let customer = await getCustomerByUserId(user.id)
  if (!customer) {
    customer = await getOrCreateCustomer(user.id, user.user_metadata.full_name)
  }
  if (!customer) redirect("/")

  const tiers = await getTiers()
  const current = getTier(customer.lifetime_spend, tiers)
  const next = getNextTier(customer.lifetime_spend, tiers)

  const progressPct = next
    ? Math.min(
        100,
        Math.round(
          ((customer.lifetime_spend - previousMin(next, tiers)) /
            Math.max(1, next.tier.min_spend - previousMin(next, tiers))) *
            100
        )
      )
    : 100

  return (
    <PageTransition defaultClass="fade">
      <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
        Sentinel · Loyalty
      </p>
      <h1 className="mt-2 mb-6 font-display text-3xl font-bold tracking-tight">
        My loyalty
      </h1>

      <div className="rounded-md border border-edge bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Current tier
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-primary">
              {current?.name ?? "No tier"}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Lifetime spend
            </p>
            <p className="mt-1 font-display text-2xl font-semibold">
              {formatUSD(customer.lifetime_spend)}
            </p>
          </div>
        </div>

        {current && (
          <p className="mt-3 text-sm text-zinc-400">
            You get{" "}
            <span className="font-semibold text-accent">
              {current.discount_pct}% off
            </span>{" "}
            every order.
          </p>
        )}

        {next ? (
          <div className="mt-6">
            <div className="mb-1 flex justify-between font-mono text-xs">
              <span className="text-zinc-400">
                {formatUSD(next.gapCents)} to reach{" "}
                <span className="font-semibold text-foreground">{next.tier.name}</span>
              </span>
              <span className="text-muted">{progressPct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.min(100, progressPct)}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {next.tier.name} members save {next.tier.discount_pct}% on every
              order.
            </p>
          </div>
        ) : (
          <p className="mt-6 text-accent">
            You&apos;ve reached the highest tier — thank you!
          </p>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className={`rounded-md border p-4 text-center transition duration-200 hover:-translate-y-0.5 ${
              current?.id === tier.id
                ? "border-primary/60 bg-primary/10 shadow-[0_0_0_1px_rgba(56,189,248,0.2)]"
                : "border-edge bg-surface hover:border-primary/40"
            }`}
          >
            <p className="font-display font-semibold">{tier.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              from {formatUSD(tier.min_spend)}
            </p>
            <p className="mt-2 text-sm font-bold text-accent">
              {tier.discount_pct}% off
            </p>
          </div>
        ))}
      </div>

      <Link
        href="/"
        transitionTypes={["nav-back"]}
        className="mt-8 inline-flex items-center gap-1.5 rounded-md border border-edge bg-surface px-3 py-1.5 text-sm font-medium transition hover:border-accent/60 hover:text-accent active:scale-[0.99]"
      >
        ← Back to catalog
      </Link>
      </div>
    </PageTransition>
  )
}