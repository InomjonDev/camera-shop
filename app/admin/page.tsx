import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { formatUSD } from "@/lib/money"
import { CountUp } from "@/components/count-up"
import { SuspenseEnter } from "@/components/suspense-enter"
import { ChartBars } from "@/components/chart-bars"
import { PageTransition } from "@/components/page-transition"
import { ORDER_STATUS_COLOR, type OrderStatus } from "@/lib/status"

export const dynamic = "force-dynamic"

const DAY_MS = 24 * 60 * 60 * 1000
const startOfDay = (d: Date) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

const CARD = "rounded-md border border-edge bg-surface p-5"

async function RevenueCard() {
  const supabase = await createClient()
  const today = startOfDay(new Date())
  const days = Array.from({ length: 7 }, (_, i) => new Date(today.getTime() - (6 - i) * DAY_MS))
  const weekStart = days[0]
  const prevStart = new Date(weekStart.getTime() - 7 * DAY_MS)

  const { data: recent } = await supabase
    .from("orders")
    .select("created_at, total_cents, status")
    .gte("created_at", prevStart.toISOString())

  const revenueByDay = new Map(days.map((d) => [d.getTime(), 0]))
  let thisWeek = 0
  let lastWeek = 0
  for (const o of recent ?? []) {
    if (o.status !== "paid") continue
    const t = startOfDay(new Date(o.created_at)).getTime()
    if (t >= weekStart.getTime()) {
      thisWeek += o.total_cents
      if (revenueByDay.has(t)) revenueByDay.set(t, (revenueByDay.get(t) ?? 0) + o.total_cents)
    } else if (t >= prevStart.getTime()) {
      lastWeek += o.total_cents
    }
  }

  const max = Math.max(...days.map((d) => revenueByDay.get(d.getTime()) ?? 0), 1)
  const growth = lastWeek === 0 ? null : Math.round(((thisWeek - lastWeek) / lastWeek) * 100)

  return (
    <div className={CARD}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">
            Revenue · last 7 days
          </p>
          <p className="mt-1 font-display text-3xl font-bold tracking-tight">
            {formatUSD(thisWeek)}
          </p>
        </div>
        <p className="font-mono text-xs text-muted">
          vs previous week{" "}
          {growth === null ? (
            <span className="text-zinc-300">—no data</span>
          ) : growth >= 0 ? (
            <span className="text-accent">▲ {growth}%</span>
          ) : (
            <span className="text-red-400">▼ {Math.abs(growth)}%</span>
          )}
        </p>
      </div>

      <ChartBars
        days={days.map((d) => {
          const value = revenueByDay.get(d.getTime()) ?? 0
          return {
            label: d.toLocaleDateString("en-US", { weekday: "narrow" }),
            value,
            pct: Math.max((value / max) * 100, value > 0 ? 6 : 2),
            positive: value > 0,
          }
        })}
      />
    </div>
  )
}

function DonutCard({
  statusCounts,
  total,
}: {
  statusCounts: Record<string, number>
  total: number
}) {
  const r = 40
  const C = 2 * Math.PI * r
  const counts = (Object.keys(ORDER_STATUS_COLOR) as OrderStatus[])
    .map((status) => ({ status, count: statusCounts[status] ?? 0 }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count)

  const segments: { status: string; len: number; from: number }[] = []
  let acc = 0
  for (const s of counts) {
    const len = (s.count / Math.max(total, 1)) * C
    segments.push({ status: s.status, len, from: acc })
    acc += len
  }

  return (
    <div className={CARD}>
      <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">
        Orders by status
      </p>
      <div className="mt-4 flex items-center gap-6">
        <div className="relative shrink-0">
          <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
            <circle cx="60" cy="60" r={r} fill="none" stroke="#3f3f46" strokeWidth="14" />
            {segments.map((s) => (
              <circle
                key={s.status}
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={ORDER_STATUS_COLOR[s.status as OrderStatus]}
                strokeWidth="14"
                strokeDasharray={`${s.len} ${C - s.len}`}
                strokeDashoffset={-s.from}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-bold">{total}</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">orders</span>
          </div>
        </div>
        <ul className="space-y-2.5">
          {Object.keys(ORDER_STATUS_COLOR).map((status) => (
            <li key={status} className="flex items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: ORDER_STATUS_COLOR[status as OrderStatus] }}
              />
              <span className="capitalize text-zinc-300">{status}</span>
              <span className="ml-auto pl-4 font-mono text-xs text-muted">
                {statusCounts[status] ?? 0}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

async function LowStockCard() {
  const supabase = await createClient()
  const { data: lowStock } = await supabase
    .from("products")
    .select("id, name, stock, active")
    .lte("stock", 5)
    .order("stock")
    .limit(8)

  return (
    <div className={CARD}>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">
          Low stock &le; 5
        </p>
        <Link
          href="/admin/products"
          className="font-mono text-[11px] uppercase tracking-wider text-primary hover:underline underline-offset-4"
        >
          Manage
        </Link>
      </div>
      {!lowStock || lowStock.length === 0 ? (
        <p className="mt-4 text-sm text-muted">All products are well stocked.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {lowStock.map((p) => (
            <li key={p.id} className="flex items-center gap-3">
              <span className="w-40 truncate text-sm text-zinc-300">{p.name}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                <div
                  className={`h-full rounded-full ${p.stock === 0 ? "bg-red-500" : "bg-amber-400"}`}
                  style={{ width: `${Math.min((p.stock / 10) * 100, 100)}%` }}
                />
              </div>
              <span className="w-14 text-right font-mono text-xs text-muted">
                {p.stock} {p.active ? "" : "· hidden"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [{ count: productCount }, { count: customerCount }, { data: orderMeta }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }).eq("active", true),
      supabase.from("customers").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("status"),
    ])

  const statusCounts: Record<string, number> = { pending: 0, paid: 0, cancelled: 0 }
  for (const order of orderMeta ?? []) {
    if (order.status in statusCounts) statusCounts[order.status] += 1
  }
  const orderCount = orderMeta?.length ?? 0

  const cards = [
    { label: "Active products", value: productCount ?? 0, href: "/admin/products" },
    { label: "Orders", value: orderCount, href: "/admin/orders" },
    { label: "Pending orders", value: statusCounts.pending, href: "/admin/orders" },
    { label: "Customers", value: customerCount ?? 0, href: "/admin/customers" },
  ]

  return (
    <PageTransition defaultClass="fade">
      <SuspenseEnter>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map((card, i) => (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-md border border-edge bg-surface p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_10px_30px_-12px_rgba(56,189,248,0.3)]"
            >
              <p className="font-display text-3xl font-bold tracking-tight">
                <CountUp value={card.value} delay={i * 70} />
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-muted transition group-hover:text-primary">
                {card.label}
              </p>
            </Link>
          ))}
        </div>

        <div className="space-y-4">
          <RevenueCard />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <DonutCard statusCounts={statusCounts} total={orderCount} />
            <LowStockCard />
          </div>
        </div>
      </div>
      </SuspenseEnter>
    </PageTransition>
  )
}