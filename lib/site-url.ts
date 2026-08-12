/** Absolute site origin — used for SEO metadata and OAuth redirects. */
export function getSiteUrl(): string {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_VERCEL_URL
  if (explicit) {
    const base = explicit.startsWith("http") ? explicit : `https://${explicit}`
    return base.replace(/\/$/, "")
  }
  return "http://localhost:3000"
}

/** Never trust the Origin header for OAuth redirects. Prefer an explicit site
 * URL (deploy platforms set NEXT_PUBLIC_SITE_URL / NEXT_PUBLIC_VERCEL_URL).
 * The request origin is only used as a last resort after sanity-checking it,
 * because Supabase only allows registered redirect URLs anyway (defense in depth). */
export async function getAuthCallbackUrl(origin: string | null): Promise<string | null> {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_VERCEL_URL
  if (explicit) {
    const base = explicit.startsWith("http") ? explicit : `https://${explicit}`
    return `${base.replace(/\/$/, "")}/auth/callback`
  }
  if (!origin) return null
  try {
    const parsed = new URL(origin)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null
    if (parsed.username || parsed.password) return null
  } catch {
    return null
  }
  return `${origin.replace(/\/$/, "")}/auth/callback`
}