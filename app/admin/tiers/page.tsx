import { createClient } from "@/lib/supabase/server"
import { PageTransition } from "@/components/page-transition"
import { formatUSD } from "@/lib/money"
import { updateTier } from "@/app/admin/actions"

export const dynamic = "force-dynamic"

export default async function AdminTiersPage() {
  const supabase = await createClient()

  const { data: tiers } = await supabase
    .from("tiers")
    .select("*")
    .order("min_spend", { ascending: true })

  return (
    <PageTransition defaultClass="fade">
      <div className="space-y-4">
      <p className="text-sm text-muted">
        Customers enter a tier when their lifetime spend reaches the threshold.
        Changes apply to future orders immediately.
      </p>

      {(tiers ?? []).map((tier) => (
        <form
          key={tier.id}
          action={updateTier}
          className="flex flex-wrap items-end gap-3 rounded-md border border-edge bg-surface p-4"
        >
          <input type="hidden" name="id" value={tier.id} />
          <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
            Name
            <input
              name="name"
              required
              defaultValue={tier.name}
              className="rounded-md border border-edge bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
            Min spend (USD)
            <input
              name="minSpend"
              type="number"
              required
              min={0}
              step="any"
              defaultValue={(tier.min_spend / 100).toFixed(2)}
              className="rounded-md border border-edge bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
            Discount (%)
            <input
              name="discountPct"
              type="number"
              required
              min={0}
              max={100}
              defaultValue={tier.discount_pct}
              className="w-24 rounded-md border border-edge bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary"
            />
          </label>
          <button
            type="submit"
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
          >
            Save
          </button>
          <span className="ml-auto font-mono text-xs text-muted">
            Current entry: {formatUSD(tier.min_spend)}
          </span>
        </form>
      ))}

      {!tiers || tiers.length === 0 ? (
        <p className="text-muted">No tiers configured — run the seed migration.</p>
      ) : null}
      </div>
    </PageTransition>
  )
}
