"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { getOwnerRole } from "@/lib/db"
import { placeOrder } from "@/lib/orders"
import { dollarsToCents } from "@/lib/money"
import { slugify } from "@/lib/utils"
import {
  PRODUCT_IMAGES_BUCKET,
  storagePathFromUrl,
} from "@/lib/storage"
import type { CartItem } from "@/lib/types"

async function requireOwner(): Promise<boolean> {
  return (await getOwnerRole()) === "owner"
}

/** Remove the stored object behind a product image URL, if it lives in our bucket. */
async function removeStoredImage(url: string | null | undefined) {
  const path = storagePathFromUrl(url)
  if (!path) return
  const supabase = await createClient()
  await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([path])
}

type ActionResult = { ok: boolean; error?: string }

/** Ordered list of photo URLs as submitted by the products form. */
function imageUrlsFromForm(formData: FormData): string[] {
  return [
    ...new Set(
      formData
        .getAll("imageUrls")
        .map((v) => String(v).trim())
        .filter(Boolean)
    ),
  ]
}

export async function createProduct(formData: FormData): Promise<ActionResult> {
  if (!(await requireOwner())) return { ok: false, error: "Not authorized" }
  const supabase = await createClient()

  const priceDollars = Number(formData.get("price") ?? 0)
  const categoryId = String(formData.get("categoryId") ?? "") || null
  const producerId = String(formData.get("producerId") ?? "") || null
  const imageUrls = imageUrlsFromForm(formData)

  const { data: inserted, error } = await supabase
    .from("products")
    .insert({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
      price_cents: dollarsToCents(priceDollars),
      stock: Math.max(0, Number(formData.get("stock") ?? 0)),
      category_id: categoryId,
      producer_id: producerId,
      image_url: imageUrls[0] ?? null,
      active: true,
    })
    .select("id")
    .maybeSingle()
  if (error) {
    console.error("[admin] createProduct failed:", error.message)
    return { ok: false, error: "Couldn't create the product" }
  }

  if (imageUrls.length > 0 && inserted) {
    const { error: imgError } = await supabase.from("product_images").insert(
      imageUrls.map((url, i) => ({
        product_id: inserted.id,
        url,
        position: i,
      }))
    )
    if (imgError) {
      console.error("[admin] createProduct images failed:", imgError.message)
    }
  }

  revalidatePath("/", "layout")
  revalidatePath("/admin/products")
  return { ok: true }
}

export async function updateProduct(formData: FormData): Promise<ActionResult> {
  if (!(await requireOwner())) return { ok: false, error: "Not authorized" }
  const supabase = await createClient()
  const id = String(formData.get("id") ?? "")
  if (!id) return { ok: false, error: "Missing product id" }

  const priceDollars = Number(formData.get("price") ?? 0)
  const imageUrls = imageUrlsFromForm(formData)

  const [{ data: existing }, { data: oldRows }] = await Promise.all([
    supabase.from("products").select("image_url").eq("id", id).maybeSingle(),
    supabase
      .from("product_images")
      .select("id, url, position")
      .eq("product_id", id)
      .order("position", { ascending: true }),
  ])

  const rows = (oldRows ?? []) as { id: string; url: string; position: number }[]
  const rowByUrl = new Map(rows.map((r) => [r.url, r.id]))
  const oldUrls = new Set([...rowByUrl.keys()])
  if (existing?.image_url && !oldUrls.has(existing.image_url)) {
    oldUrls.add(existing.image_url)
  }

  const { error } = await supabase
    .from("products")
    .update({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
      price_cents: dollarsToCents(priceDollars),
      stock: Math.max(0, Number(formData.get("stock") ?? 0)),
      category_id: String(formData.get("categoryId") ?? "") || null,
      producer_id: String(formData.get("producerId") ?? "") || null,
      image_url: imageUrls[0] ?? null,
    })
    .eq("id", id)
  if (error) {
    console.error("[admin] updateProduct failed:", error.message)
    return { ok: false, error: "Couldn't save the product" }
  }

  // Sync photos: keep rows by URL, update order, add new, drop removed.
  const keptRows = rows.filter((r) => imageUrls.includes(r.url))
  for (const row of keptRows) {
    const position = imageUrls.indexOf(row.url)
    if (position !== row.position) {
      await supabase
        .from("product_images")
        .update({ position })
        .eq("id", row.id)
    }
  }
  const addedUrls = imageUrls.filter((url) => !rowByUrl.has(url))
  if (addedUrls.length > 0) {
    await supabase.from("product_images").insert(
      addedUrls.map((url) => ({
        product_id: id,
        url,
        position: imageUrls.indexOf(url),
      }))
    )
  }
  const removedUrls = [...oldUrls].filter((url) => !imageUrls.includes(url))
  if (removedUrls.length > 0) {
    const removedRowIds = removedUrls
      .map((url) => rowByUrl.get(url))
      .filter((rid): rid is string => Boolean(rid))
    if (removedRowIds.length > 0) {
      await supabase.from("product_images").delete().in("id", removedRowIds)
    }
    for (const url of removedUrls) {
      await removeStoredImage(url)
    }
  }

  revalidatePath("/", "layout")
  revalidatePath("/admin/products")
  revalidatePath(`/products/${id}`)
  return { ok: true }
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

export async function deleteProduct(id: string): Promise<ActionResult> {
  if (!(await requireOwner())) return { ok: false, error: "Not authorized" }
  const supabase = await createClient()

  const [{ data: existing }, { data: rows }] = await Promise.all([
    supabase.from("products").select("image_url").eq("id", id).maybeSingle(),
    supabase.from("product_images").select("url").eq("product_id", id),
  ])

  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) {
    console.error("[admin] deleteProduct failed:", error.message)
    return { ok: false, error: "Couldn't delete the product" }
  }

  const urls = [
    ...new Set(
      [...(rows ?? []).map((r) => r.url), existing?.image_url].filter(
        (u): u is string => Boolean(u)
      )
    ),
  ]
  await Promise.all(urls.map((url) => removeStoredImage(url)))
  revalidatePath("/", "layout")
  revalidatePath("/admin/products")
  return { ok: true }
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
  const slug = slugify(name)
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