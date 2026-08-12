"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { getOwnerRole } from "@/lib/db"
import { placeOrder } from "@/lib/orders"
import { dollarsToCents } from "@/lib/money"
import type { CartItem } from "@/lib/types"

async function requireOwner(): Promise<boolean> {
  return (await getOwnerRole()) === "owner"
}

export async function createProduct(formData: FormData) {
  if (!(await requireOwner())) return
  const supabase = await createClient()

  const priceDollars = Number(formData.get("price") ?? 0)
  const categoryId = String(formData.get("categoryId") ?? "") || null
  const producerId = String(formData.get("producerId") ?? "") || null
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null

  const { error } = await supabase.from("products").insert({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    price_cents: dollarsToCents(priceDollars),
    stock: Math.max(0, Number(formData.get("stock") ?? 0)),
    category_id: categoryId,
    producer_id: producerId,
    image_url: imageUrl,
    active: true,
  })
  if (error) return
  revalidatePath("/", "layout")
  revalidatePath("/admin/products")
}

export async function updateProduct(formData: FormData) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const priceDollars = Number(formData.get("price") ?? 0)
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null

  const { error } = await supabase
    .from("products")
    .update({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
      price_cents: dollarsToCents(priceDollars),
      stock: Math.max(0, Number(formData.get("stock") ?? 0)),
      category_id: String(formData.get("categoryId") ?? "") || null,
      producer_id: String(formData.get("producerId") ?? "") || null,
      image_url: imageUrl,
    })
    .eq("id", id)
  if (error) return
  revalidatePath("/", "layout")
  revalidatePath("/admin/products")
}

export async function toggleProductActive(id: string) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const { data, error: readError } = await supabase.from("products").select("active").eq("id", id).maybeSingle()
  if (readError) return
  if (data) {
    const { error } = await supabase
      .from("products")
      .update({ active: !data.active })
      .eq("id", id)
    if (error) return
  }
  revalidatePath("/", "layout")
  revalidatePath("/admin/products")
}

export async function deleteProduct(id: string) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) return
  revalidatePath("/", "layout")
  revalidatePath("/admin/products")
}

export async function setOrderStatus(id: string, status: "paid" | "cancelled") {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const { error } = await supabase.from("orders").update({ status }).eq("id", id)
  if (error) return
  revalidatePath("/admin/orders")
}

export async function createWalkInCustomer(formData: FormData) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const name = String(formData.get("fullName") ?? "").trim()
  const phone = String(formData.get("phone") ?? "").trim() || null
  if (!name) return

  const { data: tier } = await supabase
    .from("tiers")
    .select("id")
    .eq("min_spend", 0)
    .maybeSingle()

  const { error } = await supabase.from("customers").insert({
    user_id: null,
    full_name: name,
    phone,
    tier_id: tier?.id ?? null,
  })
  if (error) return
  revalidatePath("/admin/customers")
}

export async function createWalkInOrder(
  customerId: string,
  items: CartItem[]
) {
  if (!(await requireOwner())) {
    return { id: null, totalCents: 0, discountPct: 0, discountCents: 0, error: "Not authorized" }
  }
  const result = await placeOrder(customerId, items)
  revalidatePath("/admin/orders")
  revalidatePath("/admin/customers")
  return result
}

export async function updateTier(formData: FormData) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const { error } = await supabase
    .from("tiers")
    .update({
      name: String(formData.get("name") ?? ""),
      min_spend: dollarsToCents(Number(formData.get("minSpend") ?? 0)),
      discount_pct: Math.max(0, Math.min(100, Number(formData.get("discountPct") ?? 0))),
    })
    .eq("id", id)
  if (error) return
  revalidatePath("/admin/tiers")
  revalidatePath("/", "layout")
}

export async function createCategory(formData: FormData) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  const { error } = await supabase.from("categories").insert({ name, slug })
  if (error) return
  revalidatePath("/admin/catalog")
  revalidatePath("/", "layout")
}

export async function deleteCategory(id: string) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const { error } = await supabase.from("categories").delete().eq("id", id)
  if (error) return
  revalidatePath("/admin/catalog")
  revalidatePath("/", "layout")
}

export async function createProducer(formData: FormData) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return
  const { error } = await supabase.from("producers").insert({ name })
  if (error) return
  revalidatePath("/admin/catalog")
  revalidatePath("/", "layout")
}

export async function deleteProducer(id: string) {
  if (!(await requireOwner())) return
  const supabase = await createClient()
  const { error } = await supabase.from("producers").delete().eq("id", id)
  if (error) return
  revalidatePath("/admin/catalog")
  revalidatePath("/", "layout")
}