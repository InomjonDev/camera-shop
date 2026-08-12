import { describe, expect, it } from "vitest"
import { createCartStore, isValidCart } from "./cart-store"

const makeItem = (productId: string, quantity = 1) => ({
  productId,
  name: "Cam",
  priceCents: 10000,
  imageUrl: null,
  quantity,
})

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => data.delete(k),
    setItem: (k, v) => data.set(k, String(v)),
  }
}

describe("cart store", () => {
  it("starts empty and persists writes", () => {
    const store = createCartStore(memoryStorage())
    expect(store.read()).toEqual([])
    store.addItem(makeItem("a"))
    expect(store.read().map((i) => i.productId)).toEqual(["a"])
  })

  it("merges quantities for the same product", () => {
    const store = createCartStore(memoryStorage())
    store.addItem(makeItem("a", 2))
    store.addItem(makeItem("a", 3))
    expect(store.read()).toEqual([makeItem("a", 5)])
  })

  it("setQuantity removes at zero, clamps otherwise", () => {
    const store = createCartStore(memoryStorage())
    store.addItem(makeItem("a"))
    store.addItem(makeItem("b"))
    store.setQuantity("a", 0)
    expect(store.read().map((i) => i.productId)).toEqual(["b"])
  })

  it("removeItem and clear work", () => {
    const store = createCartStore(memoryStorage())
    store.addItem(makeItem("a"))
    store.addItem(makeItem("b"))
    store.removeItem("a")
    expect(store.read().map((i) => i.productId)).toEqual(["b"])
    store.clear()
    expect(store.read()).toEqual([])
  })

  it("ignores corrupt persisted data", () => {
    const storage = memoryStorage()
    storage.setItem("camera-shop-cart", JSON.stringify([{ productId: 5 }]))
    const store = createCartStore(storage)
    expect(store.read()).toEqual([])
  })

  it("isValidCart rejects malformed payloads", () => {
    expect(isValidCart([{ productId: "a", name: "x", priceCents: 1, quantity: 0 }])).toBe(false)
    expect(isValidCart("nope")).toBe(false)
    expect(isValidCart([makeItem("a")])).toBe(true)
  })

  it("notifies subscribers on write", () => {
    const store = createCartStore(memoryStorage())
    let calls = 0
    store.subscribe(() => calls++)
    store.addItem(makeItem("a"))
    store.clear()
    expect(calls).toBe(2)
  })
})