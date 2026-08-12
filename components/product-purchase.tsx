"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { AddToCart } from "@/components/add-to-cart"
import { MinusIcon, PlusIcon } from "@/components/icons"
import { formatUSD } from "@/lib/money"
import type { CartItem } from "@/lib/types"

type Props = {
  item: Omit<CartItem, "quantity">
  stock: number
}

export function ProductPurchase({ item, stock }: Props) {
  const [quantity, setQuantity] = useState(1)

  const clamped = Math.max(1, Math.min(quantity, stock))
  const atMin = clamped <= 1
  const atMax = clamped >= stock

  const dec = () => setQuantity((q) => Math.max(1, Math.min(q - 1, stock)))
  const inc = () => setQuantity((q) => Math.min(stock, q + 1))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-stretch justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Quantity
          </span>
          <div className="flex items-center rounded-md border border-edge bg-background/60">
            <motion.button
              type="button"
              onClick={dec}
              disabled={atMin}
              whileTap={!atMin ? { scale: 0.92 } : undefined}
              aria-label="Decrease quantity"
              className="flex h-10 w-10 items-center justify-center rounded-l-md text-muted transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-muted"
            >
              <MinusIcon className="h-4 w-4" />
            </motion.button>
            <div
              aria-live="polite"
              className="flex h-10 w-12 items-center justify-center border-x border-edge font-mono text-sm tabular-nums"
            >
              {clamped}
            </div>
            <motion.button
              type="button"
              onClick={inc}
              disabled={atMax}
              whileTap={!atMax ? { scale: 0.92 } : undefined}
              aria-label="Increase quantity"
              className="flex h-10 w-10 items-center justify-center rounded-r-md text-muted transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-muted"
            >
              <PlusIcon className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        <div className="flex flex-col items-end justify-end gap-1.5 pb-0.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Subtotal
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={clamped}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="font-display text-2xl font-semibold tabular-nums text-primary"
            >
              {formatUSD(item.priceCents * clamped)}
            </motion.span>
          </AnimatePresence>
          <span className="text-xs text-muted">
            {formatUSD(item.priceCents)} × {clamped}
          </span>
        </div>
      </div>

      <AddToCart item={item} quantity={clamped} />
    </div>
  )
}