"use client"

import Link from "next/link"
import { useState, useEffect, useRef } from "react"
import { signOut } from "@/app/auth/actions"

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

export function MobileNav({
  signedIn,
  isOwner,
}: {
  signedIn: boolean
  isOwner: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onDoc)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onDoc)
    }
  }, [open])

  const links = [
    { href: "/", label: "Catalog" },
    { href: "/loyalty", label: "Loyalty" },
    ...(isOwner ? [{ href: "/admin", label: "Admin" }] : []),
  ]

  return (
    <nav ref={ref} className="relative sm:hidden" aria-label="Main menu">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-nav-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-9 items-center justify-center rounded-md border border-edge text-muted transition hover:border-primary/60 hover:text-primary active:scale-[0.95]"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      <div
        id="mobile-nav-menu"
        className={`absolute right-0 top-full z-50 mt-2 w-56 origin-top-right rounded-md border border-edge bg-surface p-2 shadow-2xl transition duration-150 ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-[0.97] opacity-0"
        }`}
        aria-hidden={!open}
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className="block rounded-md px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-300 transition hover:bg-surface-2 hover:text-primary"
            tabIndex={open ? 0 : -1}
          >
            {link.label}
          </Link>
        ))}
        <div className="mt-1 border-t border-edge pt-1">
          {signedIn ? (
            <form action={signOut}>
              <button
                type="submit"
                tabIndex={open ? 0 : -1}
                className="block w-full rounded-md px-3 py-2 text-left font-mono text-xs uppercase tracking-[0.2em] text-zinc-300 transition hover:bg-surface-2 hover:text-red-400"
              >
                Sign out
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
              className="block rounded-md px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-300 transition hover:bg-surface-2 hover:text-primary"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}