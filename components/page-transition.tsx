import { ViewTransition } from "react"

export function PageTransition({
  children,
  defaultClass = "none",
}: {
  children: React.ReactNode
  defaultClass?: "none" | "fade" | "nav-forward" | "nav-back"
}) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: defaultClass }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: defaultClass }}
      default={defaultClass}
    >
      {children}
    </ViewTransition>
  )
}