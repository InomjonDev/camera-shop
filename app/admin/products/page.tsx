import { createClient } from "@/lib/supabase/server"
import { AdminProductsPanel } from "@/components/admin-products-panel"
import { PageTransition } from "@/components/page-transition"

export const dynamic = "force-dynamic"

export default async function AdminProductsPage() {
  const supabase = await createClient()

  const [{ data: products }, { data: categories }, { data: producers }] =
    await Promise.all([
      supabase
        .from("products")
        .select(
          "*, producer:producers(name), category:categories(name), images:product_images(url)"
        )
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
      supabase.from("producers").select("*").order("name"),
    ])

  return (
    <PageTransition defaultClass="fade">
      <AdminProductsPanel
        products={products ?? []}
        categories={categories ?? []}
        producers={producers ?? []}
      />
    </PageTransition>
  )
}