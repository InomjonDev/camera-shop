"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "motion/react"
import type { User } from "@supabase/supabase-js"
import { signOut } from "@/app/auth/actions"
import { LogoutIcon, UserIcon, SettingsIcon, CrownIcon } from "@/components/icons"

function initialsOf(name: string | null, email: string | undefined): string {
  const source = name?.trim() || email?.split("@")[0] || "U"
  const parts = source.split(/[\s._-]+/).filter(Boolean)
  const letters = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
  return letters || (source[0]?.toUpperCase() ?? "U")
}

export function UserChip({
  user,
  role,
  name,
}: {
  user: User | null
  role: string | null
  name: string | null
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

  const isOwner = role === "owner"
  const displayName = name?.trim() || user?.email?.split("@")[0] || "User"
  const initials = initialsOf(name, user?.email)

  if (!user) {
    return (
      <Link
        href="/login"
        className="group flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30 px-4 text-sm font-semibold text-primary shadow-[0_0_0_1px_rgba(56,189,248,0.15),0_4px_16px_-4px_rgba(56,189,248,0.2)] transition hover:from-primary/30 hover:to-accent/30 hover:border-primary/50 hover:shadow-[0_0_0_1px_rgba(56,189,248,0.25),0_6px_20px_-4px_rgba(56,189,248,0.3)] active:scale-[0.98]"
      >
        <span className="flex items-center gap-1.5">
          <UserIcon className="h-4 w-4" aria-hidden />
          Sign in
        </span>
      </Link>
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`User menu for ${displayName}`}
        className="flex h-9 items-center gap-2.5 rounded-xl border border-edge bg-surface px-3 pr-2 transition hover:border-primary/40 hover:bg-surface-2 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <span className="user-avatar" style={{ width: '28px', height: '28px', fontSize: '9px' }} aria-hidden>
          {initials}
        </span>
        <span className="hidden max-w-[140px] truncate text-sm font-medium text-zinc-100 lg:block">
          {displayName}
        </span>
        {isOwner && (
          <span className="flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-primary">
            <CrownIcon className="h-3 w-3" aria-hidden />
            Owner
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, transform: "translateY(-8px) scale(0.98)" }}
            animate={{ opacity: 1, transform: "translateY(0) scale(1)" }}
            exit={{ opacity: 0, transform: "translateY(-8px) scale(0.98)" }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="mobile-menu absolute right-0 top-full z-50 mt-3 w-56 origin-top-right rounded-2xl border border-edge bg-surface p-2 shadow-2xl"
            role="menu"
            aria-orientation="vertical"
          >
            <div className="px-3 py-2 border-b border-edge">
              <p className="text-xs font-medium text-zinc-300 truncate">{displayName}</p>
              <p className="text-[11px] text-muted truncate">{user.email}</p>
            </div>

            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="mobile-menu-link flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-primary/10 hover:text-primary"
              role="menuitem"
              tabIndex={open ? 0 : -1}
            >
              <UserIcon className="h-4 w-4 shrink-0" aria-hidden />
              Account
            </Link>

            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="mobile-menu-link flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-primary/10 hover:text-primary"
              role="menuitem"
              tabIndex={open ? 0 : -1}
            >
              <SettingsIcon className="h-4 w-4 shrink-0" aria-hidden />
              Orders
            </Link>

            <div className="mt-2 border-t border-edge pt-2" />
            <form action={signOut}>
              <button
                type="submit"
                onClick={() => setOpen(false)}
                className="mobile-menu-link flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-red-500/10 hover:text-red-400"
                role="menuitem"
                tabIndex={open ? 0 : -1}
              >
                <LogoutIcon className="h-4 w-4 shrink-0" aria-hidden />
                Sign out
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}