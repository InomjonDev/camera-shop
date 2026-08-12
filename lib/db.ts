import { cache } from "react"
import { createClient } from "@/lib/supabase/server"
import type { Customer, Tier } from "@/lib/types"
import type { User } from "@supabase/supabase-js"

// Cached per request: header + footer both call this on every page.
export const getSession = cache(async (): Promise<{
  user: User | null
  role: string | null
}> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { user: null, role: null }
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()
  return { user, role: profile?.role ?? null }
})

export async function getTiers(): Promise<Tier[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("tiers")
    .select("*")
    .order("min_spend", { ascending: true })
  return (data ?? []) as Tier[]
}

export const getProfile = cache(async (userId: string) => {
  const supabase = await createClient()
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle()
  return data as
    | { id: string; role: string; full_name: string | null; phone: string | null }
    | null
})

export async function getCustomerByUserId(userId: string): Promise<Customer | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("customers")
    .select("*, tier:tiers(name, discount_pct)")
    .eq("user_id", userId)
    .maybeSingle()
  return (data as Customer | null) ?? null
}

export async function getOrCreateCustomer(
  userId: string,
  fullName?: string | null
): Promise<Customer | null> {
  const supabase = await createClient()

  const existing = await getCustomerByUserId(userId)
  if (existing) return existing

  const name = fullName ?? "Customer"

  const { data: tier } = await supabase
    .from("tiers")
    .select("id")
    .eq("min_spend", 0)
    .maybeSingle()

  const { data: customer, error } = await supabase
    .from("customers")
    .insert({
      user_id: userId,
      full_name: name,
      tier_id: tier?.id ?? null,
    })
    .select("*, tier:tiers(name, discount_pct)")
    .maybeSingle()

  if (error) return null
  return customer as Customer
}

export async function getOwnerRole() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const profile = await getProfile(user.id)
  return profile?.role ?? null
}