"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { useCart } from "@/components/cart-context"
import { CheckIcon } from "@/components/icons"
import type { CartItem } from "@/lib/types"

const FEEDBACK_MS = 1600

export function AddToCart({
  item,
  quantity = 1,
}: {
  item: Omit<CartItem, "quantity">
  quantity?: number
}) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={() => {
        addItem({ ...item, quantity })
        setAdded(true)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setAdded(false), FEEDBACK_MS)
      }}
      aria-label={`Add ${quantity > 1 ? `${quantity} units of ` : ""}${item.name} to cart`}
      className={`relative w-full overflow-hidden rounded-md px-4 py-3 font-semibold transition-colors duration-200 ${
        added
          ? "bg-accent/15 text-accent ring-1 ring-accent/50"
          : "bg-accent text-background hover:bg-accent/85"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {added ? (
          <motion.span
            key="added"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex items-center justify-center gap-2"
          >
            <CheckIcon className="h-4 w-4" />
            Added to cart{quantity > 1 ? ` · ×${quantity}` : ""}
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="block"
          >
            Add to cart
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}