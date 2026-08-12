"use client"

import { AnimatedModal } from "@/components/animated-modal"

type Props = {
  title: string
  onCancel: () => void
  onConfirm: () => void
  busy?: boolean
  confirmLabel?: string
}

export function ConfirmDialog({
  title,
  onCancel,
  onConfirm,
  busy = false,
  confirmLabel = "Confirm",
}: Props) {
  return (
    <AnimatedModal open onClose={onCancel} title={title}>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted">This action cannot be undone.</p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded-md border border-edge px-3 py-1.5 text-sm text-zinc-300 transition hover:border-primary/50 disabled:opacity-40"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-40"
        >
          {busy ? "…" : confirmLabel}
        </button>
      </div>
    </AnimatedModal>
  )
}