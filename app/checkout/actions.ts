"use server"

import { createClient } from "@/lib/supabase/server"
import { getCustomerByUserId, getOrCreateCustomer } from "@/lib/db"
import { getTiers } from "@/lib/db"
import { getTier } from "@/lib/loyalty"
import { placeOrder } from "@/lib/orders"
import type { CartItem } from "@/lib/types"

const GENERIC_ERROR = "Something went wrong. Please try again."

export async function getCheckoutInfo() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Not signed in", info: null }

  try {
    const customer = await getOrCreateCustomer(
      user.id,
      user.user_metadata.full_name
    )
    if (!customer) return { error: "Customer setup failed", info: null }

    const tiers = await getTiers()
    const tier = getTier(customer.lifetime_spend, tiers)

    return {
      error: null,
      info: {
        customerId: customer.id,
        fullName: customer.full_name,
        tierName: tier?.name ?? null,
        discountPct: tier?.discount_pct ?? 0,
      },
    }
  } catch (err) {
    console.error("[checkout] getCheckoutInfo failed:", err)
    return { error: GENERIC_ERROR, info: null }
  }
}

export async function checkoutAction(
  items: CartItem[],
  notes: string
): Promise<{ orderId: string | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return { orderId: null, error: "Not signed in" }

    const customer = await getCustomerByUserId(user.id)
    if (!customer) return { orderId: null, error: "No customer record" }

    const result = await placeOrder(customer.id, items, notes)
    if (result.error) return { orderId: null, error: result.error }

    return { orderId: result.id, error: null }
  } catch (err) {
    console.error("[checkout] checkoutAction failed:", err)
    return { orderId: null, error: GENERIC_ERROR }
  }
}