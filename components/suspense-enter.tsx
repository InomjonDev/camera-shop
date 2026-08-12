import { ViewTransition } from "react"

export function SuspenseEnter({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="slide-up" default="none">
      {children}
    </ViewTransition>
  )
}