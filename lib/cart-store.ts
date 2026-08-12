import type { CartItem } from "@/lib/types"

export const CART_STORAGE_KEY = "camera-shop-cart"

export const EMPTY_CART: CartItem[] = []

export function isValidCart(value: unknown): value is CartItem[] {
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

/** Small external store: useSyncExternalStore-compatible + localStorage-backed. */
export function createCartStore(
  storage: Pick<Storage, "getItem" | "setItem"> | null = null
) {
  let cached: CartItem[] | null = null
  const listeners = new Set<() => void>()

  const storageRef = () =>
    storage ?? (typeof window === "undefined" ? null : window.localStorage)

  const read = (): CartItem[] => {
    if (cached) return cached
    const store = storageRef()
    if (!store) return EMPTY_CART
    try {
      const raw = store.getItem(CART_STORAGE_KEY)
      const parsed: unknown = raw ? JSON.parse(raw) : EMPTY_CART
      cached = isValidCart(parsed) ? parsed : EMPTY_CART
    } catch {
      cached = EMPTY_CART
    }
    return cached
  }

  const write = (items: CartItem[]) => {
    cached = items
    const store = storageRef()
    try {
      store?.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage unavailable (private mode, quota) — keep in-memory state.
    }
    for (const listener of listeners) listener()
  }

  const subscribe = (onChange: () => void) => {
    listeners.add(onChange)
    const onStorage = () => {
      cached = null
      onChange()
    }
    if (typeof window !== "undefined") window.addEventListener("storage", onStorage)
    return () => {
      listeners.delete(onChange)
      if (typeof window !== "undefined") window.removeEventListener("storage", onStorage)
    }
  }

  const addItem = (item: CartItem) => {
    const prev = read()
    const existing = prev.find((i) => i.productId === item.productId)
    if (existing) {
      write(
        prev.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        )
      )
      return
    }
    write([...prev, item])
  }

  const setQuantity = (productId: string, quantity: number) => {
    write(
      quantity <= 0
        ? read().filter((i) => i.productId !== productId)
        : read().map((i) => (i.productId === productId ? { ...i, quantity } : i))
    )
  }

  const removeItem = (productId: string) => {
    write(read().filter((i) => i.productId !== productId))
  }

  const clear = () => write([])

  return {
    subscribe,
    read,
    addItem,
    setQuantity,
    removeItem,
    clear,
  }
}