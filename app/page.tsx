import { createClient } from "@/lib/supabase/server"
import { Catalog } from "@/components/catalog"
import { PageTransition } from "@/components/page-transition"
import { SuspenseEnter } from "@/components/suspense-enter"
import { normalizeProducts } from "@/lib/catalog"
import type { Category, Producer } from "@/lib/types"

export const metadata = { title: "Catalog" }

export const dynamic = "force-dynamic"

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function CatalogPage({ searchParams }: Props) {
  const supabase = await createClient()

  const [productsRes, producersRes, categoriesRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, description, price_cents, image_url, category_id, producer_id, stock, created_at, producer:producers(name), category:categories(name), product_images(url, position)"
      )
      .eq("active", true)
      .order("created_at", { ascending: false }),
    supabase.from("producers").select("*").order("name"),
    supabase.from("categories").select("*").order("name"),
  ])

  if (productsRes.error || producersRes.error || categoriesRes.error) {
    throw new Error("Failed to load catalog")
  }

  const products = normalizeProducts(productsRes.data ?? [])
  const producers = (producersRes.data ?? []) as Producer[]
  const categories = (categoriesRes.data ?? []) as Category[]

  const initialSearch = new URLSearchParams(
    Object.entries(await searchParams).flatMap(([k, v]) =>
      Array.isArray(v) ? v.map((x) => [k, x]) : [[k, v ?? ""]]
    )
  ).toString()

  return (
    <PageTransition>
      <SuspenseEnter>
      <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
            Sentinel Security · Surveillance Store
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Camera catalog
          </h1>
          <p className="mt-1 text-sm text-muted">
            IP cameras, dome &amp; bullet units, NVRs and accessories. Order online,
            pay in store — loyalty discounts apply.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-edge bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-accent">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          {products.length} channels online
        </div>
      </div>

      <Catalog
        products={products}
        producers={producers}
        categories={categories}
        initialSearch={initialSearch}
      />
      </div>
      </SuspenseEnter>
    </PageTransition>
  )
}