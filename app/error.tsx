"use client"

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
        Sentinel · Error
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-muted">
        Please try again. If the problem persists, contact our team.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-block rounded-md bg-accent px-4 py-2.5 font-semibold text-background transition hover:bg-accent/85 active:scale-[0.99]"
      >
        Try again
      </button>
    </div>
  )
}