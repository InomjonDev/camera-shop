import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatUSD } from "@/lib/money"
import { first } from "@/lib/utils"
import { PageTransition } from "@/components/page-transition"
import {
  ORDER_STATUS_BADGE,
  type OrderStatus,
} from "@/lib/status"

export const dynamic = "force-dynamic"

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  return { title: `Order #${id.slice(0, 8).toUpperCase()}` }
}

export default async function OrderDetailPage({ params, searchParams }: Props) {
  const { id } = await params
  const justPlaced = first((await searchParams).placed) === "1"

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: customer } = await supabase
    .from("customers")
    .select("id, full_name")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!customer) redirect("/")

  const { data: order, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .eq("customer_id", customer.id)
    .maybeSingle()

  if (error) throw new Error("Failed to load order")
  if (!order) notFound()

  return (
    <PageTransition defaultClass="fade">
      <div className="mx-auto max-w-3xl px-4 py-10">
        {justPlaced && (
          <div className="mb-6 rounded-md border border-accent/40 bg-accent/10 p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              Order received
            </p>
            <h1 className="mt-1 text-lg font-bold text-accent">
              Thank you — your order is confirmed.
            </h1>
            <p className="mt-1 text-sm text-zinc-300">
              Please pay in store when you pick up your order. We&apos;ll have it
              ready for you.
            </p>
          </div>
        )}

      <div className="rounded-md border border-edge bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            Order #{(order.id as string).slice(0, 8).toUpperCase()}
          </h2>
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
              ORDER_STATUS_BADGE[order.status as OrderStatus] ??
              "border-primary/40 bg-primary/10 text-primary"
            }`}
          >
            {order.status}
          </span>
        </div>
        <p className="mt-1 font-mono text-xs text-muted">
          Placed{" "}
          {new Date(order.created_at).toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>

        <ul className="mt-5 space-y-2 text-sm">
          {(order.items ?? []).map(
            (item: {
              id: string
              name: string
              unit_price_cents: number
              quantity: number
            }) => (
              <li key={item.id} className="flex justify-between gap-2">
                <span className="text-zinc-300">
                  {item.quantity}× {item.name}
                </span>
                <span>{formatUSD(item.unit_price_cents * item.quantity)}</span>
              </li>
            )
          )}
        </ul>

        <div className="mt-4 space-y-1.5 border-t border-edge pt-4 text-sm">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span>{formatUSD(order.subtotal_cents)}</span>
          </div>
          {order.discount_pct > 0 && (
            <div className="flex justify-between text-accent">
              <span>Loyalty discount ({order.discount_pct}%)</span>
              <span>
                −{formatUSD(order.subtotal_cents - order.total_cents)}
              </span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-zinc-200">
            <span>You pay</span>
            <span>{formatUSD(order.total_cents)}</span>
          </div>
        </div>
      </div>

      <Link
        href="/orders"
        transitionTypes={["nav-back"]}
        className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-edge bg-surface px-3 py-1.5 text-sm font-medium transition hover:border-accent/60 hover:text-accent active:scale-[0.99]"
      >
        ← All orders
      </Link>
      </div>
    </PageTransition>
  )
}