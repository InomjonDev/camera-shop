import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getCustomerByUserId } from "@/lib/db"
import { formatUSD } from "@/lib/money"
import { PageTransition } from "@/components/page-transition"
import {
  ORDER_STATUS_BADGE,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/lib/status"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Order History",
  description: "View your in-store pickup orders at Sentinel Security.",
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const customer = await getCustomerByUserId(user.id)
  if (!customer) redirect("/")

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("customer_id", customer.id)
    .order("created_at", { ascending: false })

  return (
    <PageTransition defaultClass="fade">
      <div className="mx-auto max-w-4xl px-4 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
        Sentinel · Orders
      </p>
      <h1 className="mt-2 mb-6 font-display text-3xl font-bold tracking-tight">
        My orders
      </h1>

      {orders && orders.length > 0 ? (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="rounded-md border border-edge bg-surface p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-muted">
                    {new Date(order.created_at).toLocaleString("en-US", {
                      dateStyle: "medium",
                    })}{" "}
                    · #{(order.id as string).slice(0, 8).toUpperCase()}
                  </p>
                  <p className="mt-0.5 font-display text-lg font-semibold">
                    {formatUSD(order.total_cents)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      ORDER_STATUS_BADGE[order.status as OrderStatus] ?? ""
                    }`}
                  >
                    {ORDER_STATUS_LABEL[order.status as OrderStatus] ?? order.status}
                  </span>
                  <Link
                    href={`/orders/${order.id}`}
                    transitionTypes={["nav-forward"]}
                    className="text-sm text-primary underline underline-offset-4"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-md border border-edge bg-surface p-12 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
            Sentinel · Orders
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-muted">
            Your pickups will appear here once you place an order.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-md bg-accent px-5 py-2.5 font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
          >
            Browse catalog
          </Link>
        </div>
      )}
      </div>
    </PageTransition>
  )
}