import { createClient } from "@/lib/supabase/server"
import type { CartItem } from "@/lib/types"

export type PlacedOrder = {
  id: string
  totalCents: number
  discountPct: number
  discountCents: number
  error: string | null
}

export const ORDER_ERROR_GENERIC =
  "Something went wrong placing your order. Please try again."

const ORDER_ERRORS: Record<string, string> = {
  empty: "Cart is empty",
  quantity: "Invalid item quantity. Please review your cart.",
  unavailable: "An item in your cart is no longer available",
  stock: "Not enough stock for an item in your cart",
  unauthorized: "Not authorized to place this order",
  E_STOCK: "Not enough stock for an item in your cart",
}

type PlaceOrderResult = {
  ok: boolean
  error?: string | null
  orderId?: string | null
  subtotalCents?: number | null
  discountPct?: number | null
  discountCents?: number | null
  totalCents?: number | null
}

const failed = (error: string): PlacedOrder => ({
  id: "",
  totalCents: 0,
  discountPct: 0,
  discountCents: 0,
  error,
})

export async function placeOrder(
  customerId: string,
  items: CartItem[],
  notes = ""
): Promise<PlacedOrder> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc("place_order", {
      p_customer_id: customerId,
      p_items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
      p_notes: notes.trim().slice(0, 2000),
    })

    if (error) {
      // An actual concurrency oversell raises P0002/E_STOCK inside the RPC
      // and rolls the transaction back.
      if (error.code === "P0002" && error.message?.includes("E_STOCK")) {
        return failed(ORDER_ERRORS.E_STOCK)
      }
      console.error("[orders] placeOrder rpc failed:", error.code, error.message)
      return failed(ORDER_ERROR_GENERIC)
    }

    const result = data as PlaceOrderResult | null
    if (!result?.ok || !result.orderId) {
      return failed(ORDER_ERRORS[result?.error ?? ""] ?? ORDER_ERROR_GENERIC)
    }

    return {
      id: result.orderId,
      totalCents: result.totalCents ?? 0,
      discountPct: result.discountPct ?? 0,
      discountCents: result.discountCents ?? 0,
      error: null,
    }
  } catch (err) {
    console.error("[orders] placeOrder failed:", err)
    return failed(ORDER_ERROR_GENERIC)
  }
}