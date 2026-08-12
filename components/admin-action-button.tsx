"use client"

import { useState, useTransition } from "react"
import { AnimatedModal } from "@/components/animated-modal"

type Props = {
  action: () => Promise<void> | void
  label: string
  confirmText?: string
  className?: string
}

export function AdminActionButton({
  action,
  label,
  confirmText,
  className = "text-red-400 underline",
}: Props) {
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
        disabled={pending}
        onClick={() => {
          if (confirmText) setConfirming(true)
          else run()
        }}
        className={`${className} disabled:opacity-50`}
      >
        {pending ? "…" : label}
      </button>

      {confirming && (
        <AnimatedModal open onClose={() => setConfirming(false)} title={confirmText ?? label}>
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