"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export function NavLinks({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname()

  const links = [
    { href: "/", label: "Catalog" },
    { href: "/loyalty", label: "Loyalty" },
    ...(isOwner ? [{ href: "/admin", label: "Admin" }] : []),
  ]

  return (
    <nav className="hidden items-center gap-5 sm:flex">
      {links.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative font-mono text-xs uppercase tracking-[0.2em] transition ${
              active ? "text-primary" : "text-muted hover:text-primary"
            }`}
          >
            <span
              className={`absolute -bottom-1.5 left-0 right-0 h-px bg-primary shadow-[0_0_8px_rgba(56,189,248,0.8)] transition-opacity duration-200 ${
                active ? "opacity-100" : "opacity-0"
              }`}
              aria-hidden
            />
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
