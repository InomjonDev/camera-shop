"use client"

import { useState, useTransition } from "react"
import { ConfirmDialog } from "@/components/confirm-dialog"

type Props = {
  action: () => Promise<void> | void
  label: string
  confirmText?: string
  className?: string
  busyClassName?: string
}

export function AdminActionButton({
  action,
  label,
  confirmText,
  className = "text-red-400 underline",
  busyClassName = "disabled:opacity-50",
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
        className={`${className} ${busyClassName}`}
      >
        {pending ? "…" : label}
      </button>

      {confirming && (
        <ConfirmDialog
          title={confirmText ?? label}
          onCancel={() => setConfirming(false)}
          onConfirm={run}
          busy={pending}
        />
      )}
    </>
  )
}