"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useCart } from "@/components/cart-context"
import { applyDiscount } from "@/lib/loyalty"
import { formatUSD } from "@/lib/money"
import { PageTransition } from "@/components/page-transition"
import {
  checkoutAction,
  getCheckoutInfo,
} from "@/app/checkout/actions"

type CheckoutInfo = {
  customerId: string
  fullName: string
  tierName: string | null
  discountPct: number
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotalCents, clear } = useCart()
  const [info, setInfo] = useState<CheckoutInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getCheckoutInfo().then(
      (res) => {
        if (res.error) setError(res.error)
        else setInfo(res.info)
      },
      () => setError("Something went wrong. Please try again.")
    )
  }, [])

  if (items.length === 0) {
    return (
      <PageTransition defaultClass="fade">
        <div className="mx-auto max-w-6xl px-4 py-24 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
            Sentinel · Checkout
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Nothing to check out
          </h1>
          <p className="mt-2 text-sm text-muted">
            Your cart is empty. Browse the catalog to add cameras first.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-md bg-accent px-4 py-2.5 font-semibold text-background transition hover:bg-accent/85 active:scale-[0.99]"
          >
            Browse catalog
          </Link>
        </div>
      </PageTransition>
    )
  }

  const pricing = info ? applyDiscount(subtotalCents, info.discountPct) : null

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const form = new FormData(e.currentTarget)
    const notes = String(form.get("notes") ?? "")
    const result = await checkoutAction(items, notes)
    setBusy(false)
    if (result.error) {
      setError(result.error)
      return
    }
    clear()
    router.push(`/orders/${result.orderId}?placed=1`, {
      transitionTypes: ["nav-forward"],
    })
  }

  return (
    <PageTransition defaultClass="nav-forward">
      <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
        Sentinel · Checkout
      </p>
      <h1 className="mt-2 mb-6 font-display text-3xl font-bold tracking-tight">
        Checkout
      </h1>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_320px]">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="rounded-md border border-edge bg-surface p-5">
            <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              Customer details
            </h2>
            {info ? (
              <p className="text-sm text-zinc-400">
                Signed in as <span className="text-foreground">{info.fullName}</span>
                {info.tierName && (
                  <>
                    {" "}
                    — <span className="text-accent">{info.tierName} member</span>{" "}
                    ({info.discountPct}% off)
                  </>
                )}
              </p>
            ) : error ? (
              <p className="text-sm text-red-400">{error}</p>
            ) : (
              <p className="font-mono text-sm text-muted" aria-live="polite">
                LOADING…
              </p>
            )}
          </div>

          <div className="rounded-md border border-edge bg-surface p-5">
            <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              Order notes (optional)
            </h2>
            <textarea
              name="notes"
              rows={3}
              aria-label="Order notes"
              placeholder="Pickup time, install questions…"
              className="w-full rounded-md border border-edge bg-background px-3 py-2 text-sm outline-none transition focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={busy || !info}
            className="w-full rounded-md bg-accent px-4 py-3 font-semibold text-background transition hover:bg-accent/85 active:scale-[0.99] disabled:opacity-40"
          >
            <span aria-live="polite" role="status">
              {busy ? "Placing order…" : "Place order — pay in store"}
            </span>
          </button>

          {error && !info && (
            <p className="text-sm text-red-400">
              {error} <Link href="/login" className="underline">Sign in</Link>.
            </p>
          )}
        </form>

        <aside className="space-y-2 rounded-md border border-edge bg-surface p-5 text-sm h-fit">
          <h2 className="mb-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            Summary
          </h2>
          {items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-2 text-zinc-400">
              <span className="truncate">
                {item.quantity}× {item.name}
              </span>
              <span>{formatUSD(item.priceCents * item.quantity)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-edge pt-2">
            <span>Subtotal</span>
            <span>{formatUSD(subtotalCents)}</span>
          </div>
          {pricing && pricing.discountCents > 0 && (
            <div className="flex justify-between text-accent">
              <span>Loyalty discount ({pricing.discountPct}%)</span>
              <span>−{formatUSD(pricing.discountCents)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-edge pt-2 font-semibold">
            <span>Total</span>
            <span>{formatUSD((pricing ?? { totalCents: subtotalCents }).totalCents)}</span>
          </div>
          <p className="pt-2 text-xs text-muted">
            Pay in store on pickup. Orders are confirmed by our team once received.
          </p>
        </aside>
      </div>
      </div>
    </PageTransition>
  )
}