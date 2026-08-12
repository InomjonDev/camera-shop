"use client"

import { useRef } from "react"
import { animate, useInView } from "motion/react"
import { useEffect, useState } from "react"

export function CountUp({ value, delay = 0 }: { value: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-40px" })
  const [display, setDisplay] = useState("00")

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, {
      duration: 0.6,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(String(Math.round(v)).padStart(2, "0")),
    })
    return () => controls.stop()
  }, [inView, value, delay])

  return <span ref={ref}>{display}</span>
}