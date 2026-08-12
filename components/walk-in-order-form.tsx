"use client"

import { useState } from "react"
import { createWalkInOrder } from "@/app/admin/actions"
import { formatUSD } from "@/lib/money"
import type { CartItem } from "@/lib/types"

type ProductOption = {
  id: string
  name: string
  price_cents: number
  stock: number
}

type Row = { product: ProductOption; quantity: number }

export function WalkInOrderForm({
  customerId,
  customerName,
  products,
}: {
  customerId: string
  customerName: string
  products: ProductOption[]
}) {
  const [rows, setRows] = useState<Row[]>([])
  const [result, setResult] = useState<{ id: string | null; error: string | null }>({ id: null, error: null })
  const [busy, setBusy] = useState(false)

  const addRow = () => {
    const available = products.filter(
      (p) => !rows.some((r) => r.product.id === p.id) && p.stock > 0
    )
    if (available.length === 0) return
    setRows((prev) => [...prev, { product: available[0], quantity: 1 }])
  }

  const removeRow = (index: number) =>
    setRows((prev) => prev.filter((_, i) => i !== index))

  const setQty = (index: number, product: ProductOption, quantity: number) =>
    setRows((prev) =>
      prev.map((r, i) =>
        i === index
          ? { product, quantity: Math.max(1, Math.min(product.stock, quantity)) }
          : r
      )
    )

  const submit = async () => {
    setBusy(true)
    const items: CartItem[] = rows.map((r) => ({
      productId: r.product.id,
      name: r.product.name,
      priceCents: r.product.price_cents,
      imageUrl: null,
      quantity: r.quantity,
    }))
    const res = await createWalkInOrder(customerId, items)
    setResult({ id: res.id || null, error: res.error })
    setBusy(false)
    if (res.id) setRows([])
  }

  return (
    <div className="mt-3 rounded-md border border-edge bg-surface-2 p-3">
      <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-muted">
        Walk-in order · {customerName}
      </p>

      {rows.length === 0 && (
        <button
          type="button"
          onClick={addRow}
          className="rounded-md border border-edge px-3 py-1.5 text-sm text-zinc-300 transition hover:border-primary/50 hover:text-primary"
        >
          + Add item
        </button>
      )}

      {rows.length > 0 && (
        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={`${row.product.id}-${i}`} className="flex flex-wrap items-center gap-2">
              <select
                value={row.product.id}
                aria-label={`Item ${i + 1} product`}
                onChange={(e) => {
                  const product = products.find((p) => p.id === e.target.value)
                  if (product) setQty(i, product, 1)
                }}
                className="min-w-[160px] flex-1 rounded-md border border-edge bg-surface px-2 py-1.5 text-sm outline-none transition focus:border-primary"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    {p.name} ({formatUSD(p.price_cents)}, {p.stock} in stock)
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={row.product.stock}
                aria-label={`Item ${i + 1} quantity`}
                value={row.quantity}
                onChange={(e) => setQty(i, row.product, Number(e.target.value))}
                className="w-16 rounded-md border border-edge bg-surface px-2 py-1.5 text-sm outline-none transition focus:border-primary"
              />
              <button
                type="button"
                onClick={() => removeRow(i)}
                className="flex h-6 w-6 items-center justify-center rounded text-sm text-muted transition hover:text-red-400"
                aria-label={`Remove item ${i + 1}`}
              >
                ✕
              </button>
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={addRow}
              className="rounded-md border border-edge px-3 py-1.5 text-sm text-zinc-300 transition hover:border-primary/50 hover:text-primary"
            >
              + Add item
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={submit}
              className="rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98] disabled:opacity-40"
            >
              {busy ? "Placing…" : "Place order"}
            </button>
          </div>
          {result?.error && (
            <p className="text-sm text-red-400">{result.error}</p>
          )}
          {result?.id && (
            <p className="text-sm text-accent">Order created #{result.id.slice(0, 8).toUpperCase()}</p>
          )}
        </div>
      )}
    </div>
  )
}