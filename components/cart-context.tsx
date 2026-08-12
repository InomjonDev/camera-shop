"use client"

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { createCartStore, EMPTY_CART } from "@/lib/cart-store"
import type { CartItem } from "@/lib/types"

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotalCents: number
  addItem: (item: CartItem) => void
  setQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const STORE = createCartStore()

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(STORE.subscribe, STORE.read, () => EMPTY_CART)

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotalCents: items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0),
      addItem: STORE.addItem,
      setQuantity: STORE.setQuantity,
      removeItem: STORE.removeItem,
      clear: STORE.clear,
    }),
    [items]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}