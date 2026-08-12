import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/"

  // Only allow same-origin relative paths (defense in depth against
  // open-redirect if this concatenation is ever refactored).
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : "/"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`)
    const { url, key } = getSupabaseEnv()
    console.error(
      "[auth/callback] exchangeCodeForSession failed:",
      error.code,
      error.message,
      { url, keyHead: key.slice(0, 14), keyTail: key.slice(-4), keyLen: key.length }
    )
  } else {
    console.error("[auth/callback] missing code in callback", request.url)
  }

  return NextResponse.redirect(`${origin}/login?error=Could not sign in with Google`)
}