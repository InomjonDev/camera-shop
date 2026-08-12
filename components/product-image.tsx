import { ViewTransition } from "react"
import { channelCode } from "@/lib/channels"

const STROKE = "#38bdf8"

function DomeGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden>
      <path d="M14 22a18 18 0 0 1 36 0v4H14v-4Z" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="32" cy="33" r="8" stroke={STROKE} strokeWidth="2.5" />
      <circle cx="32" cy="33" r="2.5" fill={STROKE} />
      <path d="M20 26h24M16 22v12M48 22v12" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
      <path d="M24 48h16" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function BulletGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden>
      <path d="M8 26h34v18H8z" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="48" cy="35" r="9" stroke={STROKE} strokeWidth="2.5" />
      <circle cx="48" cy="35" r="3" fill={STROKE} />
      <path d="M18 26v18M14 20v6M44 8l-8 12" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function NvrGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden>
      <rect x="10" y="14" width="44" height="36" rx="3" stroke={STROKE} strokeWidth="2.5" />
      <path d="M18 22h28M18 28h28" stroke={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <circle cx="22" cy="40" r="2.5" fill={STROKE} />
      <circle cx="29" cy="40" r="2.5" fill={STROKE} />
      <rect x="36" y="37" width="10" height="6" rx="1" stroke={STROKE} strokeWidth="2" />
      <path d="M10 8h6M22 8h6" stroke={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

function AccessoryGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden>
      <path d="M32 8 56 22v20L32 56 8 42V22L32 8Z" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 30 52 42M32 30v18" stroke={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <circle cx="32" cy="30" r="6" stroke={STROKE} strokeWidth="2.5" />
    </svg>
  )
}

function glyphFor(categoryId: string | null) {
  if (!categoryId) return <AccessoryGlyph />
  const tail = categoryId.replace(/-/g, "").slice(-3)
  if (tail === "101") return <DomeGlyph />
  if (tail === "102") return <BulletGlyph />
  if (tail === "103") return <NvrGlyph />
  return <AccessoryGlyph />
}

const SCANLINES =
  "repeating-linear-gradient(0deg, transparent 0 2px, rgba(148, 163, 184, 0.045) 2px 3px)"

type Props = {
  id: string
  name: string
  imageUrl: string | null
  categoryId: string | null
  producerName?: string | null
}

export function ProductImage({ id, name, imageUrl, categoryId, producerName }: Props) {
  const glyph = glyphFor(categoryId)

  return (
    <ViewTransition name={`product-img-${id}`} share="morph" default="none">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[radial-gradient(120%_120%_at_50%_-10%,rgba(56,189,248,0.14),transparent_55%)] bg-surface-2">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={name} loading="lazy" decoding="async" className="h-full w-full object-contain" />
        ) : (
          <div className="text-primary/80 transition-transform duration-500 group-hover:scale-110">
            {glyph}
          </div>
        )}

        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: SCANLINES }} />

        <span className="absolute left-2.5 top-2.5 rounded-sm border border-edge bg-background/70 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-primary/90">
          {channelCode(id)}
        </span>

        <span className="absolute right-2.5 top-2.5 flex items-center gap-1.5 rounded-sm border border-edge bg-background/70 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-accent">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          LIVE
        </span>

        <span className="absolute bottom-2.5 left-2.5 font-mono text-[10px] tracking-wider text-muted">
          {producerName?.toUpperCase() ?? "UNBRANDED"}
        </span>
      </div>
    </ViewTransition>
  )
}