"use client"

import Link from "next/link"
import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "motion/react"
import { signOut } from "@/app/auth/actions"
import { CloseIcon, MenuIcon } from "@/components/icons"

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
      <motion.button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-nav-menu"
        onClick={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.92 }}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-edge bg-surface text-muted transition hover:border-primary/40 hover:text-primary hover:bg-surface-2"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <CloseIcon key="close" className="h-5 w-5" />
          ) : (
            <MenuIcon key="menu" className="h-5 w-5" />
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, transform: "translateY(-8px) scale(0.98)", filter: "blur(4px)" }}
            animate={{ opacity: 1, transform: "translateY(0) scale(1)", filter: "blur(0px)" }}
            exit={{ opacity: 0, transform: "translateY(-8px) scale(0.98)", filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="mobile-menu absolute right-0 top-full z-50 mt-3 w-64 origin-top-right rounded-2xl border border-edge bg-surface/95 backdrop-blur-xl shadow-2xl"
            role="menu"
            aria-orientation="vertical"
          >
            <div className="p-2 space-y-1">
              {links.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.04, type: "spring", stiffness: 400, damping: 30 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="mobile-menu-link flex items-center gap-3 w-full rounded-xl px-4 py-3 text-sm font-medium text-zinc-300"
                    role="menuitem"
                    tabIndex={open ? 0 : -1}
                    data-active={false}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="border-t border-edge p-2">
              {signedIn ? (
                <form action={signOut}>
                  <motion.button
                    type="submit"
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="mobile-menu-link flex items-center gap-3 w-full rounded-xl px-4 py-3 text-sm font-medium text-zinc-300"
                    role="menuitem"
                    tabIndex={open ? 0 : -1}
                  >
                    Sign out
                  </motion.button>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                >
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="mobile-menu-link flex items-center gap-3 w-full rounded-xl px-4 py-3 text-sm font-medium text-zinc-300"
                    role="menuitem"
                    tabIndex={open ? 0 : -1}
                  >
                    Sign in
                  </Link>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}