import Link from "next/link"
import { getSession } from "@/lib/db"

function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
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
  )
}

export async function Footer() {
  const { user, role } = await getSession()
  const isOwner = role === "owner"

  return (
    <footer className="mt-16 border-t border-edge bg-background/60">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-[1fr_auto]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="text-primary">
              <BrandMark />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              Sentinel<span className="text-primary">.</span>security
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            IP cameras, dome &amp; bullet units, NVRs and accessories to protect
            your property. Order online, pay in store.
          </p>
        </div>

        <div className="flex gap-12">
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
              Shop
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-zinc-400 transition hover:text-primary">
                  Catalog
                </Link>
              </li>
              <li>
                <Link href="/loyalty" className="text-zinc-400 transition hover:text-primary">
                  Loyalty
                </Link>
              </li>
              {user && (
                <li>
                  <Link href="/orders" className="text-zinc-400 transition hover:text-primary">
                    My orders
                  </Link>
                </li>
              )}
            </ul>
          </div>
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
              Account
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href={user ? "/cart" : "/login"}
                  className="text-zinc-400 transition hover:text-primary"
                >
                  {user ? "Cart" : "Sign in"}
                </Link>
              </li>
              {isOwner && (
                <li>
                  <Link href="/admin" className="text-zinc-400 transition hover:text-primary">
                    Admin panel
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-edge">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[11px] tracking-wider text-muted">
          <span>© {new Date().getFullYear()} Sentinel Security</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            ALL SYSTEMS ONLINE
          </span>
        </div>
      </div>
    </footer>
  )
}
