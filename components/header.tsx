import Link from "next/link"
import { getSession } from "@/lib/db"
import { signOut } from "@/app/auth/actions"
import { CartButton } from "@/components/cart-button"
import { MobileNav } from "@/components/mobile-nav"
import { NavLinks } from "@/components/nav-links"

export async function Header() {
  const { user, role } = await getSession()
  const isOwner = role === "owner"

  return (
    <header
      className="sticky top-0 z-40 border-b border-edge bg-background/85 backdrop-blur"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-4 px-4 py-2">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
              <path
                d="M3.5 6h10v12h-10zM13.5 10h7v8h-7z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="9" cy="12" r="2.6" stroke="#34d399" strokeWidth="1.6" />
              <circle cx="17" cy="14" r="1.3" fill="#38bdf8" />
              <path d="M6 3.5v2.5M10 3.5v2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className="font-display text-lg font-bold tracking-tight">
              Sentinel<span className="text-primary">.</span>security
            </span>
          </Link>
          <NavLinks isOwner={isOwner} />
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <CartButton />
          <div className="hidden sm:block">
            {user ? (
              <form action={signOut}>
                <button
                  type="submit"
                  className="font-mono text-xs uppercase tracking-[0.2em] text-muted transition hover:text-red-400"
                >
                  Sign out
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-background transition hover:bg-accent/85 active:scale-[0.97]"
              >
                Sign in
              </Link>
            )}
          </div>
          <MobileNav signedIn={!!user} isOwner={isOwner} />
        </div>
      </div>
    </header>
  )
}