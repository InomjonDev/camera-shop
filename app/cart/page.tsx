"use client"

import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { useCart } from "@/components/cart-context"
import { formatUSD } from "@/lib/money"
import { channelCode } from "@/lib/channels"

export default function CartPage() {
  const { items, setQuantity, removeItem, subtotalCents, clear } = useCart()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
          Sentinel · Cart
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
          Cart is empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          No cameras queued for pickup yet. Browse the catalog to arm your site.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-md bg-accent px-5 py-2.5 font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
        >
          Browse catalog
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
        Sentinel · Cart
      </p>
      <h1 className="mt-2 mb-6 font-display text-3xl font-bold tracking-tight">Cart</h1>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_300px]">
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.li
                key={item.productId}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                className="flex flex-wrap items-center gap-3 overflow-hidden rounded-md border border-edge bg-surface p-4"
              >
                <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-sm border border-edge bg-surface-2 font-mono text-[10px] text-primary">
                  {channelCode(item.productId)}
                </span>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-medium transition hover:text-primary"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm text-muted">
                    {formatUSD(item.priceCents)} each
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-edge text-muted transition hover:border-primary/60 hover:text-primary active:scale-[0.92]"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-mono text-sm">{item.quantity}</span>
                  <button
                    onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-edge text-muted transition hover:border-primary/60 hover:text-primary active:scale-[0.92]"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="ml-2 text-sm text-muted transition hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <aside className="h-fit space-y-4 rounded-md border border-edge bg-surface p-5">
          <div className="flex justify-between font-mono text-xs">
            <span className="uppercase tracking-[0.15em] text-muted">Subtotal</span>
            <span className="text-foreground">{formatUSD(subtotalCents)}</span>
          </div>
          <p className="text-xs text-muted">
            Your loyalty discount is applied at checkout.
          </p>
          <Link
            href="/checkout"
            transitionTypes={["nav-forward"]}
            className="block rounded-md bg-accent px-4 py-2.5 text-center font-semibold text-background transition hover:bg-accent/85 active:scale-[0.99]"
          >
            Checkout
          </Link>
          <button
            onClick={clear}
            className="w-full text-center text-sm text-muted transition hover:text-red-400"
          >
            Empty cart
          </button>
        </aside>
      </div>
    </div>
  )
}