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
    <nav className="hidden items-center gap-1 sm:flex" aria-label="Main navigation">
      {links.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            className="nav-link"
            data-active={active}
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}