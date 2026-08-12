import Link from "next/link"
import { PageTransition } from "@/components/page-transition"

export default function NotFound() {
  return (
    <PageTransition defaultClass="fade">
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
          404 · Signal lost
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
          No camera on that channel
        </h1>
        <p className="mt-3 text-sm text-muted">
          The page you&apos;re looking for isn&apos;t on this network. It may
          have been moved, renamed, or taken offline.
        </p>
        <Link
          href="/"
          transitionTypes={["nav-back"]}
          className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-edge bg-surface px-3 py-1.5 text-sm font-medium transition hover:border-accent/60 hover:text-accent active:scale-[0.99]"
        >
          ← Back to catalog
        </Link>
      </div>
    </PageTransition>
  )
}