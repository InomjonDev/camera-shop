import { ViewTransition } from "react"

function SkeletonTile() {
  return (
    <div className="animate-pulse overflow-hidden rounded-md border border-edge bg-surface">
      <div className="aspect-[4/3] bg-surface-2" />
      <div className="space-y-2.5 p-4">
        <div className="h-2.5 w-1/3 rounded-sm bg-surface-2" />
        <div className="h-4 w-4/5 rounded-sm bg-surface-2" />
        <div className="flex items-end justify-between pt-2">
          <div className="h-5 w-16 rounded-sm bg-surface-2" />
          <div className="h-3 w-14 rounded-sm bg-surface-2" />
        </div>
      </div>
    </div>
  )
}

export default function Loading() {
  return (
    <ViewTransition exit="slide-down" default="none">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8">
          <div className="h-3 w-44 animate-pulse rounded-sm bg-surface-2" />
          <div className="mt-3 h-8 w-56 animate-pulse rounded-sm bg-surface-2" />
          <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded-sm bg-surface-2" />
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
          <div className="hidden animate-pulse space-y-6 md:block">
            <div className="h-3 w-16 rounded-sm bg-surface-2" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-3.5 w-full rounded-sm bg-surface-2" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonTile key={i} />
            ))}
          </div>
        </div>
      </div>
    </ViewTransition>
  )
}