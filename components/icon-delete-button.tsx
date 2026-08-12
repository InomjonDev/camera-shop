"use client"

import { useState, useTransition } from "react"
import { AnimatedModal } from "@/components/animated-modal"

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconDeleteButton({
  action,
  title,
  confirmText,
}: {
  action: () => Promise<void> | void
  title: string
  confirmText: string
}) {
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)

  const run = () => {
    setConfirming(false)
    startTransition(async () => {
      await action()
    })
  }

  return (
    <>
      <button
        type="button"
        aria-label={title}
        title={title}
        disabled={pending}
        onClick={() => setConfirming(true)}
        className="flex h-8 w-8 items-center justify-center rounded-md border border-edge text-zinc-400 transition hover:border-red-500/60 hover:text-red-400 disabled:opacity-40"
      >
        {pending ? <span className="text-xs">…</span> : <TrashIcon />}
      </button>

      {confirming && (
        <AnimatedModal open onClose={() => setConfirming(false)} title={title}>
          <p className="font-display text-lg font-semibold">{confirmText}</p>
          <p className="mt-1 text-sm text-muted">
            This action cannot be undone.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-md border border-edge px-3 py-1.5 text-sm text-zinc-300 transition hover:border-primary/50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={run}
              disabled={pending}
              className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-40"
            >
              {pending ? "…" : "Confirm"}
            </button>
          </div>
        </AnimatedModal>
      )}
    </>
  )
}