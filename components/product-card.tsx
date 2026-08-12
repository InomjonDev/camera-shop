import Link from "next/link"
import { formatUSD } from "@/lib/money"
import type { Product } from "@/lib/types"
import { ProductImage } from "@/components/product-image"

export function ProductCard({ product }: { product: Product }) {
  const outOfStock = product.stock <= 0

  return (
    <Link
      href={`/products/${product.id}`}
      transitionTypes={["nav-forward"]}
      className="group flex h-full flex-col overflow-hidden rounded-md border border-edge bg-surface transition duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_0_0_1px_rgba(56,189,248,0.25),0_16px_40px_-12px_rgba(56,189,248,0.3)]"
    >
      <ProductImage
        id={product.id}
        name={product.name}
        imageUrl={product.image_url}
        categoryId={product.category_id}
        producerName={product.producer?.name}
      />

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          <span>{product.category?.name ?? "General"}</span>
          <span className={outOfStock ? "text-red-400" : "text-accent"}>
            {outOfStock ? "OFFLINE" : "ONLINE"}
          </span>
        </div>
        <h3 className="font-medium leading-snug text-foreground transition group-hover:text-primary">
          {product.name}
        </h3>
        <div className="mt-auto flex items-end justify-between pt-3">
          <span className="font-display text-lg font-semibold tracking-tight">
            {formatUSD(product.price_cents)}
          </span>
          <span className={`text-xs ${outOfStock ? "text-red-400" : "text-muted"}`}>
            {outOfStock ? "Out of stock" : `stock ${product.stock}`}
          </span>
        </div>
      </div>
    </Link>
  )
}