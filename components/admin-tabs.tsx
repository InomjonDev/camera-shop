"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ViewTransition } from "react"

const TABS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/tiers", label: "Loyalty tiers" },
  { href: "/admin/catalog", label: "Categories & brands" },
]

export function AdminTabs() {
  const pathname = usePathname()

  return (
    <nav className="mt-5 flex flex-wrap gap-2">
      {TABS.map((tab) => {
        const active = pathname === tab.href
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.15em] transition ${
              active
                ? "border-transparent text-primary"
                : "border-edge text-zinc-300 hover:border-primary/50 hover:text-primary"
            }`}
          >
            {active && (
              <ViewTransition name="admin-tab-pill" share="tab-underline" default="none">
                <span
                  aria-hidden
                  className="absolute -inset-px -z-10 rounded-md border border-primary/60 bg-primary/10 shadow-[0_0_20px_-6px_rgba(56,189,248,0.5)]"
                />
              </ViewTransition>
            )}
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}