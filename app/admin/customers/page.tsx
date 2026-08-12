import { createClient } from "@/lib/supabase/server"
import { PageTransition } from "@/components/page-transition"
import { formatUSD } from "@/lib/money"
import { createWalkInCustomer } from "@/app/admin/actions"
import { WalkInOrderForm } from "@/components/walk-in-order-form"

export const dynamic = "force-dynamic"

export default async function AdminCustomersPage() {
  const supabase = await createClient()

  const { data: customers } = await supabase
    .from("customers")
    .select("*, tier:tiers(name, discount_pct)")
    .order("created_at", { ascending: false })

  const { data: products } = await supabase
    .from("products")
    .select("id, name, price_cents, stock")
    .eq("active", true)
    .order("name")

  return (
    <PageTransition defaultClass="fade">
      <div className="space-y-8">
      <div className="rounded-md border border-edge bg-surface p-5">
        <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Register a walk-in customer
        </h2>
        <form action={createWalkInCustomer} className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <input
            name="fullName"
            required
            aria-label="Full name"
            placeholder="Full name"
            className="rounded-md border border-edge bg-surface px-3 py-2 text-sm outline-none transition focus:border-primary"
          />
          <input
            name="phone"
            aria-label="Phone (optional)"
            placeholder="Phone (optional)"
            className="rounded-md border border-edge bg-surface px-3 py-2 text-sm outline-none transition focus:border-primary"
          />
          <button
            type="submit"
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
          >
            Register customer
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {(customers ?? []).length === 0 && (
          <p className="py-16 text-center text-muted">No customers yet.</p>
        )}

        {(customers ?? []).map((customer) => (
          <div
            key={customer.id}
            className="rounded-md border border-edge bg-surface p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">
                  {customer.full_name}
                  {customer.user_id ? (
                    <span className="ml-2 rounded-full border border-edge px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      online
                    </span>
                  ) : (
                    <span className="ml-2 rounded-full border border-edge px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      walk-in
                    </span>
                  )}
                </p>
                <p className="font-mono text-xs text-muted">
                  {customer.phone ?? "no phone"} · lifetime spend{" "}
                  <span className="text-zinc-300">
                    {formatUSD(customer.lifetime_spend)}
                  </span>
                </p>
              </div>
              <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
                {customer.tier?.name ?? "No tier"} · {customer.tier?.discount_pct ?? 0}%
              </span>
            </div>

            <WalkInOrderForm
              customerId={customer.id}
              customerName={customer.full_name}
              products={(products ?? []).map((p) => ({
                id: p.id,
                name: p.name,
                price_cents: p.price_cents,
                stock: p.stock,
              }))}
            />
          </div>
        ))}
      </div>
      </div>
    </PageTransition>
  )
}
