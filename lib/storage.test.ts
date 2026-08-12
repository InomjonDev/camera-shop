import { describe, expect, it } from "vitest"
import { storagePathFromUrl } from "./storage"

const BASE = "https://aojwvdwafavtyaidfsez.supabase.co/storage/v1/object/public/product-images/"

describe("storagePathFromUrl", () => {
  it("returns the object path for a product image URL", () => {
    const url = `${BASE}products/1723400000000-abc.jpg`
    expect(storagePathFromUrl(url, BASE)).toBe("products/1723400000000-abc.jpg")
  })

  it("decodes percent-encoded paths", () => {
    const url = `${BASE}products/a%20b.png`
    expect(storagePathFromUrl(url, BASE)).toBe("products/a b.png")
  })

  it("ignores query strings and fragments", () => {
    const url = `${BASE}products/x.jpg?width=300#top`
    expect(storagePathFromUrl(url, BASE)).toBe("products/x.jpg")
  })

  it("returns null for non-bucket URLs", () => {
    expect(storagePathFromUrl("https://example.com/img.jpg", BASE)).toBeNull()
    expect(storagePathFromUrl("https://other.supabase.co/storage/v1/object/public/other/x.jpg", BASE)).toBeNull()
  })

  it("returns null for null, empty, and traversal paths", () => {
    expect(storagePathFromUrl(null, BASE)).toBeNull()
    expect(storagePathFromUrl("", BASE)).toBeNull()
    expect(storagePathFromUrl(`${BASE}..%2F..%2Fetc%2Fpasswd`, BASE)).toBeNull()
  })
})