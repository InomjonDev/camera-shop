import type { Metadata } from "next"
import { createClient } from "@/lib/supabase/server"
import { PageTransition } from "@/components/page-transition"
import { formatUSD } from "@/lib/money"
import { setOrderStatus } from "@/app/admin/actions"
import { AdminActionButton } from "@/components/admin-action-button"
import {
  ORDER_STATUS_BADGE,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/lib/status"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false },
}

export default async function AdminOrdersPage() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from("orders")
    .select("*, customer:customers(full_name), items:order_items(*)")
    .order("created_at", { ascending: false })

  return (
    <PageTransition defaultClass="fade">
      <div className="space-y-3">
      {(orders ?? []).length === 0 && (
        <p className="py-16 text-center text-muted">No orders yet.</p>
      )}

      {(orders ?? []).map((order) => (
        <div
          key={order.id}
          className="rounded-md border border-edge bg-surface p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">
                {order.customer?.full_name ?? "Unknown customer"}
              </p>
              <p className="font-mono text-xs text-muted">
                #{String(order.id).slice(0, 8).toUpperCase()} ·{" "}
                {new Date(order.created_at).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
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
              <span className="font-display font-semibold">{formatUSD(order.total_cents)}</span>
              <div className="flex gap-2">
                {order.status !== "paid" && (
                  <AdminActionButton
                    action={setOrderStatus.bind(null, order.id, "paid")}
                    label="Mark paid"
                    className="rounded-md border border-accent/50 px-3 py-1 text-sm text-accent transition hover:bg-accent/10"
                  />
                )}
                {order.status !== "cancelled" && (
                  <AdminActionButton
                    action={setOrderStatus.bind(null, order.id, "cancelled")}
                    label="Cancel"
                    confirmText="Cancel this order?"
                    className="rounded-md border border-edge px-3 py-1 text-sm text-zinc-400 transition hover:border-red-500/50 hover:text-red-400"
                  />
                )}
              </div>
            </div>
          </div>

          <details className="mt-3">
            <summary className="cursor-pointer font-mono text-xs uppercase tracking-[0.15em] text-muted transition hover:text-zinc-300">
              Items ({order.items?.length ?? 0})
            </summary>
            <ul className="mt-2 space-y-1 text-sm text-zinc-400">
              {(order.items ?? []).map(
                (item: {
                  id: string
                  name: string
                  unit_price_cents: number
                  quantity: number
                }) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.quantity}× {item.name}
                    </span>
                    <span>{formatUSD(item.unit_price_cents * item.quantity)}</span>
                  </li>
                )
              )}
              <li className="flex justify-between border-t border-edge pt-1 text-zinc-300">
                <span>Subtotal</span>
                <span>{formatUSD(order.subtotal_cents)}</span>
              </li>
              {order.discount_pct > 0 && (
                <li className="flex justify-between text-accent">
                  <span>Loyalty ({order.discount_pct}%)</span>
                  <span>−{formatUSD(order.subtotal_cents - order.total_cents)}</span>
                </li>
              )}
              {order.notes && (
                <li className="pt-1 text-muted">Notes: {order.notes}</li>
              )}
            </ul>
          </details>
        </div>
      ))}
      </div>
    </PageTransition>
  )
}
