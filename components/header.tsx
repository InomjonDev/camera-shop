import Link from "next/link"
import { getProfile, getSession } from "@/lib/db"
import { CartButton } from "@/components/cart-button"
import { MobileNav } from "@/components/mobile-nav"
import { NavLinks } from "@/components/nav-links"
import { UserChip } from "@/components/user-chip"
import { CameraLogo } from "@/components/icons"

export async function Header() {
  const { user, role } = await getSession()
  const profile = user ? await getProfile(user.id) : null

  return (
    <header
      className="sticky top-0 z-40 header-glass"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href="/"
            className="logo-link group flex shrink-0 items-center gap-3"
            aria-label="Sentinel.security - Home"
          >
            <CameraLogo className="logo-mark h-7 w-7 text-primary transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105" aria-hidden />
            <span className="logo-text font-display text-xl font-bold tracking-tight">
              Sentinel<span className="text-primary">.</span>security
            </span>
          </Link>
          <NavLinks isOwner={role === "owner"} />
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <CartButton />
          <div className="hidden md:block">
            <UserChip user={user} role={role} name={profile?.full_name ?? null} />
          </div>
          <MobileNav signedIn={!!user} isOwner={role === "owner"} />
        </div>
      </div>
    </header>
  )
}