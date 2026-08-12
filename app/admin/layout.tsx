import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getOwnerRole } from "@/lib/db"
import { AdminTabs } from "@/components/admin-tabs"

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Sentinel Admin" },
  robots: { index: false },
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const role = await getOwnerRole()
  if (role !== "owner") redirect("/")

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
        Sentinel · Control Room
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
        Admin panel
      </h1>
      <AdminTabs />
      <div className="mt-8">{children}</div>
    </div>
  )
}