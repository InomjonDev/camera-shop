"use client"

import Link from "next/link"
import { motion, AnimatePresence } from "motion/react"
import { useCart } from "@/components/cart-context"

export function CartButton() {
  const { count } = useCart()
  const hasItems = count > 0

  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
      className="cart-button group flex items-center gap-2"
    >
      <motion.div
        animate={{ rotate: hasItems ? [0, -8, 8, -4, 4, 0] : 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        className="flex items-center justify-center"
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <path
            d="M4 5h2l2.4 11.2a1.5 1.5 0 0 0 1.47 1.15h7.7a1.5 1.5 0 0 0 1.46-1.14L20.5 8H6.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="20" r="1.4" fill="currentColor" />
          <circle cx="17.5" cy="20" r="1.4" fill="currentColor" />
        </svg>
      </motion.div>

      <span className="hidden sm:inline">Cart</span>

      <AnimatePresence mode="wait">
        {hasItems && (
          <motion.span
            key="count"
            initial={{ scale: 0.3, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.3, opacity: 0, rotate: 20 }}
            transition={{ type: "spring", stiffness: 520, damping: 24 }}
            className="cart-count font-mono text-[10px] font-bold tracking-widest"
          >
            {count > 99 ? "99+" : String(count)}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  )
}