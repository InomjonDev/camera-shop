"use client"

import { useEffect } from "react"

const BENIGN_TRANSITION_ERRORS = [
  "Transition was aborted because of invalid state",
  "View transition was skipped because document visibility state is hidden",
  "View transition was skipped because the document was not fully active",
]

function isBenignTransitionError(message: string) {
  const value = message.toLowerCase()
  return BENIGN_TRANSITION_ERRORS.some((m) => value.includes(m.toLowerCase()))
}

export function ViewTransitionGuard() {
  useEffect(() => {
    const onUnhandledRejection = (e: PromiseRejectionEvent) => {
      const reason = e.reason as { name?: string; message?: string } | null
      if (
        reason &&
        (reason.name === "InvalidStateError" || reason.name === "AbortError") &&
        isBenignTransitionError(reason.message ?? "")
      ) {
        e.preventDefault()
      }
    }
    const onError = (e: ErrorEvent) => {
      if (isBenignTransitionError(e.message)) {
        e.preventDefault()
      }
    }
    window.addEventListener("unhandledrejection", onUnhandledRejection)
    window.addEventListener("error", onError)
    return () => {
      window.removeEventListener("unhandledrejection", onUnhandledRejection)
      window.removeEventListener("error", onError)
    }
  }, [])

  return null
}