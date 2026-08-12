import { createClient } from "@/lib/supabase/server"
import { PageTransition } from "@/components/page-transition"
import {
  createCategory,
  createProducer,
  deleteCategory,
  deleteProducer,
} from "@/app/admin/actions"
import { IconDeleteButton } from "@/components/icon-delete-button"

export const dynamic = "force-dynamic"

export default async function AdminCatalogPage() {
  const supabase = await createClient()

  const [{ data: categories }, { data: producers }] = await Promise.all([
    supabase.from("categories").select("*").order("name"),
    supabase.from("producers").select("*").order("name"),
  ])

  return (
    <PageTransition defaultClass="fade">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="rounded-md border border-edge bg-surface p-5">
        <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Categories
        </h2>
        <form action={createCategory} className="mb-4 flex gap-2">
          <input
            name="name"
            required
            aria-label="New category name"
            placeholder="e.g. IP cameras"
            className="flex-1 rounded-md border border-edge bg-surface px-3 py-2 text-sm outline-none transition focus:border-primary"
          />
          <button
            type="submit"
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
          >
            Add
          </button>
        </form>
        <ul className="space-y-1.5">
          {(categories ?? []).map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between rounded-md bg-surface-2 px-3 py-2 text-sm"
            >
              <span>
                {c.name} <span className="font-mono text-xs text-muted">({c.slug})</span>
              </span>
              <IconDeleteButton
                action={deleteCategory.bind(null, c.id)}
                title={`Delete category ${c.name}`}
                confirmText={`Delete category "${c.name}"? Products keep but lose the category.`}
              />
            </li>
          ))}
          {(categories ?? []).length === 0 && (
            <p className="text-sm text-muted">No categories yet.</p>
          )}
        </ul>
      </div>

      <div className="rounded-md border border-edge bg-surface p-5">
        <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Producers (brands)
        </h2>
        <form action={createProducer} className="mb-4 flex gap-2">
          <input
            name="name"
            required
            aria-label="New brand name"
            placeholder="e.g. Hikvision"
            className="flex-1 rounded-md border border-edge bg-surface px-3 py-2 text-sm outline-none transition focus:border-primary"
          />
          <button
            type="submit"
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.98]"
          >
            Add
          </button>
        </form>
        <ul className="space-y-1.5">
          {(producers ?? []).map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-md bg-surface-2 px-3 py-2 text-sm"
            >
              <span>{p.name}</span>
              <IconDeleteButton
                action={deleteProducer.bind(null, p.id)}
                title={`Delete brand ${p.name}`}
                confirmText={`Delete brand "${p.name}"? Products keep but lose the brand.`}
              />
            </li>
          ))}
          {(producers ?? []).length === 0 && (
            <p className="text-sm text-muted">No producers yet.</p>
          )}
        </ul>
      </div>
      </div>
    </PageTransition>
  )
}
