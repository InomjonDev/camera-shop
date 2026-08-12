import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatUSD } from "@/lib/money"
import { AddToCart } from "@/components/add-to-cart"
import { ProductImage } from "@/components/product-image"
import { PageTransition } from "@/components/page-transition"

export const dynamic = "force-dynamic"

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from("products")
    .select("name, description")
    .eq("id", id)
    .eq("active", true)
    .maybeSingle()
  if (!data) return { title: "Product" }
  return {
    title: data.name,
    description: data.description || undefined,
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: product, error } = await supabase
    .from("products")
    .select("*, producer:producers(name), category:categories(name)")
    .eq("id", id)
    .eq("active", true)
    .maybeSingle()

  if (error) throw new Error("Failed to load product")
  if (!product) notFound()

  const outOfStock = product.stock <= 0

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href="/"
          transitionTypes={["nav-back"]}
          className="group inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-primary"
        >
          <span aria-hidden className="transition-transform group-hover:-translate-x-0.5">
            ←
          </span>
          Back to catalog
        </Link>
      <div className="mt-6 grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-md border border-edge">
          <ProductImage
            id={product.id}
            name={product.name}
            imageUrl={product.image_url}
            categoryId={product.category_id}
            producerName={product.producer?.name}
          />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em]">
            <span className="rounded-sm border border-edge px-2 py-0.5 text-primary">
              {product.producer?.name ?? "No brand"}
            </span>
            <span className="rounded-sm border border-edge px-2 py-0.5 text-muted">
              {product.category?.name ?? "General"}
            </span>
            <span
              className={`ml-auto flex items-center gap-1.5 rounded-sm border border-edge px-2 py-0.5 ${
                outOfStock ? "text-red-400" : "text-accent"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${outOfStock ? "bg-red-400" : "animate-pulse bg-accent"}`}
              />
              {outOfStock ? "OFFLINE" : "LIVE"}
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight">
            {product.name}
          </h1>

          <div className="flex items-center gap-4">
            <span className="font-display text-3xl font-semibold text-primary">
              {formatUSD(product.price_cents)}
            </span>
            <span className={`text-sm ${outOfStock ? "text-red-400" : "text-muted"}`}>
              {outOfStock ? "Out of stock" : `${product.stock} units in stock`}
            </span>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-400">
            {product.description || "No description yet."}
          </p>

          {outOfStock ? (
            <p className="rounded-md border border-edge bg-surface p-4 text-sm text-muted">
              This unit is out of stock. Check back soon.
            </p>
          ) : (
            <AddToCart
              item={{
                productId: product.id,
                name: product.name,
                priceCents: product.price_cents,
                imageUrl: product.image_url,
              }}
            />
          )}

          <p className="text-xs text-muted">
            Order online and pay in store. Loyalty members get automatic discounts
            at checkout.
          </p>
        </div>
      </div>
      </div>
    </PageTransition>
  )
}