"use client"

import Link from "next/link"
import { useCart } from "@/components/cart-context"

export function CartButton() {
  const { count } = useCart()
  return (
    <Link
      href="/cart"
      className="group relative flex items-center gap-2 rounded-md border border-edge px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:border-primary/60 hover:text-primary"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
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
      Cart
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 animate-[badge-pop_0.25s_ease-out] items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-background">
          {count}
        </span>
      )}
    </Link>
  )
}