"use client"

import { motion } from "motion/react"
import { formatUSD } from "@/lib/money"

type ChartDay = {
  label: string
  value: number
  pct: number
  positive: boolean
}

export function ChartBars({ days }: { days: ChartDay[] }) {
  return (
    <div className="mt-5 flex h-40 items-end gap-2 sm:gap-3">
      {days.map((d, i) => (
        <div key={`${d.label}-${i}`} className="group flex flex-1 flex-col items-center gap-1.5">
          <span className="font-mono text-[10px] text-muted opacity-0 transition group-hover:opacity-100">
            {d.value > 0 ? formatUSD(d.value) : ""}
          </span>
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${d.pct}%` }}
            transition={{ duration: 0.55, delay: 0.06 * i, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full rounded-sm transition-colors ${
              d.positive ? "bg-primary/80 group-hover:bg-primary" : "bg-surface-2"
            }`}
          />
          <span className="font-mono text-[10px] uppercase text-muted">
            {d.label}
          </span>
        </div>
      ))}
    </div>
  )
}