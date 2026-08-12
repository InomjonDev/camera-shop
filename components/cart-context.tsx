"use client"

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import type { CartItem } from "@/lib/types"

const STORAGE_KEY = "camera-shop-cart"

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

const EMPTY_CART: CartItem[] = []

function isValidCart(value: unknown): value is CartItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (i) =>
        i !== null &&
        typeof i === "object" &&
        typeof (i as CartItem).productId === "string" &&
        typeof (i as CartItem).name === "string" &&
        typeof (i as CartItem).priceCents === "number" &&
        Number.isInteger((i as CartItem).quantity) &&
        (i as CartItem).quantity > 0
    )
  )
}

let cached: CartItem[] | null = null
const listeners = new Set<() => void>()

function readCart(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART
  if (cached) return cached
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : EMPTY_CART
    cached = isValidCart(parsed) ? parsed : EMPTY_CART
  } catch {
    cached = EMPTY_CART
  }
  return cached
}

function writeCart(items: CartItem[]) {
  cached = items
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }
  for (const listener of listeners) listener()
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  const onStorage = () => {
    cached = null
    onChange()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener("storage", onStorage)
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, readCart, () => EMPTY_CART)

  const addItem = useCallback((item: CartItem) => {
    const prev = readCart()
    const existing = prev.find((i) => i.productId === item.productId)
    if (existing) {
      writeCart(
        prev.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        )
      )
      return
    }
    writeCart([...prev, item])
  }, [])

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const prev = readCart()
    writeCart(
      quantity <= 0
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    )
  }, [])

  const removeItem = useCallback((productId: string) => {
    writeCart(readCart().filter((i) => i.productId !== productId))
  }, [])

  const clear = useCallback(() => writeCart([]), [])

  const count = items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotalCents = items.reduce(
    (sum, i) => sum + i.priceCents * i.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{ items, count, subtotalCents, addItem, setQuantity, removeItem, clear }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}
