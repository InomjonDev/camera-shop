"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { ProductImage } from "@/components/product-image"

type Props = {
  id: string
  name: string
  imageUrls: string[]
  categoryId: string | null
  producerName?: string | null
}

const SCANLINES =
  "repeating-linear-gradient(0deg, transparent 0 2px, rgba(148, 163, 184, 0.05) 2px 3px)"

export function ProductGallery({ id, name, imageUrls, categoryId, producerName }: Props) {
  const [active, setActive] = useState(0)

  return (
    <div className="flex flex-col gap-3">
      <ProductImage
        id={id}
        name={name}
        imageUrl={imageUrls[active] ?? null}
        categoryId={categoryId}
        producerName={producerName}
      />

      <div className="flex items-center gap-2" role="tablist" aria-label="Product photos">
        {imageUrls.map((url, i) => {
          const isActive = active === i
          return (
            <motion.button
              key={url}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Photo ${i + 1} of ${imageUrls.length}`}
              onClick={() => setActive(i)}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className={`relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-sm border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 ${
                isActive
                  ? "border-primary/80"
                  : "border-edge opacity-70 hover:opacity-100 hover:border-primary/50"
              }`}
            >
              <div className="absolute inset-0 bg-surface-2" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${name} photo ${i + 1}`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-contain p-0.5"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{ backgroundImage: SCANLINES }}
              />
              <span className="absolute bottom-1 left-1.5 font-mono text-[9px] tracking-wider text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              {isActive && (
                <motion.span
                  layoutId="gallery-active-frame"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  className="pointer-events-none absolute inset-0 rounded-sm ring-2 ring-primary/80 shadow-[0_0_16px_rgba(56,189,248,0.35)]"
                />
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}