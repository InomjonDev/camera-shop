"use client"

import Link from "next/link"
import { useState, useTransition, useEffect } from "react"
import { AnimatePresence, motion } from "motion/react"
import { formatUSD } from "@/lib/money"
import {
  createProduct,
  deleteProduct,
  toggleProductActive,
  updateProduct,
} from "@/app/admin/actions"
import { AnimatedModal } from "@/components/animated-modal"

type ProductRow = {
  id: string
  name: string
  description: string | null
  price_cents: number
  stock: number
  image_url: string | null
  category_id: string | null
  producer_id: string | null
  active: boolean
  producer: { name: string } | null
  category: { name: string } | null
}

type Option = { id: string; name: string }

const INPUT =
  "w-full rounded-md border border-edge bg-surface px-3 py-2 text-sm outline-none transition focus:border-primary"

const ICON =
  "flex h-8 w-8 items-center justify-center rounded-md border transition disabled:opacity-40"

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 20h4L20 8l-4-4L4 16v4z" strokeLinejoin="round" />
      <path d="M14 6l4 4" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
      <path d="M5 5l14 14M9.5 10.5a2.5 2.5 0 003 3M4.5 8.8A10.5 10.5 0 002 12s3.5 6 10 6c1.8 0 3.4-.4 4.8-1M19.5 8.8A10.6 10.6 0 0122 12s-3.5 6-10 6" strokeLinecap="round" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

function ProductFormFields({
  product,
  categories,
  producers,
}: {
  product?: ProductRow | null
  categories: Option[]
  producers: Option[]
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {product && <input type="hidden" name="id" value={product.id} />}
      <input
        name="name"
        required
        aria-label="Product name"
        defaultValue={product?.name ?? ""}
        placeholder="Product name"
        className={INPUT}
      />
      <input
        name="price"
        type="number"
        required
        min={0}
        step="any"
        aria-label="Price in USD"
        defaultValue={product ? (product.price_cents / 100).toString() : ""}
        placeholder="Price (USD)"
        className={INPUT}
      />
      <input
        name="stock"
        type="number"
        min={0}
        aria-label="Stock quantity"
        defaultValue={product?.stock ?? 0}
        placeholder="Stock"
        className={INPUT}
      />
      <input
        name="imageUrl"
        aria-label="Image URL"
        defaultValue={product?.image_url ?? ""}
        placeholder="Image URL (optional)"
        className={INPUT}
      />
      <select name="categoryId" aria-label="Category" defaultValue={product?.category_id ?? ""} className={INPUT}>
        <option value="">No category</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <select name="producerId" aria-label="Brand" defaultValue={product?.producer_id ?? ""} className={INPUT}>
        <option value="">No brand</option>
        {producers.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <textarea
        name="description"
        rows={2}
        aria-label="Description"
        defaultValue={product?.description ?? ""}
        placeholder="Description (optional)"
        className={`${INPUT} sm:col-span-2`}
      />
    </div>
  )
}

function ConfirmModal({
  title,
  onCancel,
  onConfirm,
  busy,
}: {
  title: string
  onCancel: () => void
  onConfirm: () => void
  busy: boolean
}) {
  return (
    <AnimatedModal open onClose={onCancel} title={title}>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted">This action cannot be undone.</p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-edge px-3 py-1.5 text-sm text-zinc-300 transition hover:border-primary/50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-40"
        >
          {busy ? "…" : "Confirm"}
        </button>
      </div>
    </AnimatedModal>
  )
}

export function AdminProductsPanel({
  products,
  categories,
  producers,
}: {
  products: ProductRow[]
  categories: Option[]
  producers: Option[]
}) {
  const [trayOpen, setTrayOpen] = useState(false)
  const [editing, setEditing] = useState<ProductRow | null>(null)
  const [deleting, setDeleting] = useState<ProductRow | null>(null)
  const [busy, setBusy] = useState(false)
  const [pending, startTransition] = useTransition()

  const closeModals = () => {
    setEditing(null)
    setDeleting(null)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModals()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const runToggle = (p: ProductRow) => {
    setBusy(true)
    startTransition(async () => {
      await toggleProductActive(p.id)
      setBusy(false)
    })
  }

  const runDelete = () => {
    if (!deleting) return
    const target = deleting
    setBusy(true)
    startTransition(async () => {
      await deleteProduct(target.id)
      setBusy(false)
      setDeleting(null)
    })
  }

  const submitEdit = (formData: FormData) => {
    startTransition(async () => {
      await updateProduct(formData)
      setEditing(null)
    })
  }

  const statusBadge = (p: ProductRow) => (
    <span
      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
        p.active
          ? "border-accent/40 bg-accent/10 text-accent"
          : "border-red-500/40 bg-red-500/10 text-red-400"
      }`}
    >
      {p.active ? "Active" : "Hidden"}
    </span>
  )

  const actionButtons = (p: ProductRow) => (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={`Edit ${p.name}`}
        title="Edit"
        onClick={() => setEditing(p)}
        className={`${ICON} border-edge text-zinc-300 hover:border-primary/60 hover:text-primary`}
      >
        <PencilIcon />
      </button>
      <button
        type="button"
        aria-label={p.active ? `Hide ${p.name}` : `Show ${p.name}`}
        title={p.active ? "Visible — click to hide" : "Hidden — click to show"}
        onClick={() => runToggle(p)}
        className={`${ICON} border-edge ${
          p.active
            ? "text-primary hover:border-primary/60 hover:text-primary"
            : "text-zinc-500 hover:border-red-500/60 hover:text-red-400"
        }`}
      >
        {p.active ? <EyeIcon /> : <EyeOffIcon />}
      </button>
      <button
        type="button"
        aria-label={`Delete ${p.name}`}
        title="Delete"
        onClick={() => setDeleting(p)}
        className={`${ICON} border-edge text-zinc-400 hover:border-red-500/60 hover:text-red-400`}
      >
        <TrashIcon />
      </button>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          {products.length} products
        </h2>
        <button
          type="button"
          onClick={() => setTrayOpen((v) => !v)}
          className="flex items-center gap-2 rounded-md bg-accent px-3.5 py-2 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
        >
          <PlusIcon />
          {trayOpen ? "Close" : "Add product"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {trayOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
            className="overflow-hidden"
          >
            <div className="rounded-md border border-edge bg-surface p-5">
              <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                Add product
              </h2>
              <form action={createProduct} className="space-y-4">
                <ProductFormFields product={null} categories={categories} producers={producers} />
                <button
                  type="submit"
                  className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
                >
                  Add product
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="hidden overflow-x-auto rounded-md border border-edge md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-edge bg-surface text-muted">
            <tr>
              <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em]">Product</th>
              <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em]">Brand</th>
              <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em]">Price</th>
              <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em]">Stock</th>
              <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em]">Status</th>
              <th className="px-4 py-2.5 text-right font-mono text-[11px] uppercase tracking-[0.15em]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-edge bg-surface-2/40">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-2.5">
                  <Link href={`/products/${p.id}`} className="transition hover:text-primary">
                    {p.name}
                  </Link>
                  {p.category && <p className="text-xs text-muted">{p.category.name}</p>}
                </td>
                <td className="px-4 py-2.5 text-zinc-400">{p.producer?.name ?? "—"}</td>
                <td className="px-4 py-2.5">{formatUSD(p.price_cents)}</td>
                <td className="px-4 py-2.5 font-mono">{p.stock}</td>
                <td className="px-4 py-2.5">{statusBadge(p)}</td>
                <td className="px-4 py-2.5">
                  <div className="flex justify-end">{actionButtons(p)}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {products.map((p) => (
          <li key={p.id} className="rounded-md border border-edge bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/products/${p.id}`} className="font-medium transition hover:text-primary">
                  {p.name}
                </Link>
                <p className="text-xs text-muted">
                  {[p.category?.name, p.producer?.name].filter(Boolean).join(" · ") || "No category"}
                </p>
              </div>
              {statusBadge(p)}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="font-display text-lg font-semibold tracking-tight">
                {formatUSD(p.price_cents)}
                <span className="ml-2 font-mono text-xs font-normal text-muted">stock {p.stock}</span>
              </p>
              {actionButtons(p)}
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <AnimatedModal
          open
          onClose={() => setEditing(null)}
          maxWidth="max-w-lg"
          scrollable
          title={`Edit: ${editing.name}`}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              Edit: {editing.name}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setEditing(null)}
              className="rounded-md border border-edge p-1.5 text-muted transition hover:border-primary/60 hover:text-primary"
            >
              <XIcon />
            </button>
          </div>
          <form action={submitEdit} className="space-y-4">
            <ProductFormFields product={editing} categories={categories} producers={producers} />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-md border border-edge px-4 py-2 text-sm transition hover:border-primary/50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98] disabled:opacity-40"
              >
                {pending ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </AnimatedModal>
      )}

      {deleting && (
        <ConfirmModal
          title={`Delete "${deleting.name}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={runDelete}
          busy={busy}
        />
      )}
    </div>
  )
}
