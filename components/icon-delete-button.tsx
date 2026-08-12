"use client"

import { useState, useTransition } from "react"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { TrashIcon } from "@/components/icons"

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
        {pending ? <span className="text-xs">…</span> : <TrashIcon className="h-3.5 w-3.5" />}
      </button>

      {confirming && (
        <ConfirmDialog
          title={confirmText}
          onCancel={() => setConfirming(false)}
          onConfirm={run}
          busy={pending}
        />
      )}
    </>
  )
}