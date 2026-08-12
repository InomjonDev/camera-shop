"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { createClient } from "@/lib/supabase/server"

const AUTH_FRIENDLY: Record<string, string> = {
  invalid_credentials: "Incorrect email or password.",
  email_not_confirmed: "Please confirm your email before signing in.",
  weak_password: "Password is too weak. Use at least 6 characters.",
  user_already_exists: "An account with this email already exists.",
  email_address_not_authorized: "This email is not allowed to sign up.",
  validation_failed: "Please check your details and try again.",
}

const AUTH_GENERIC = "Something went wrong. Please try again."

// Only allow same-origin relative paths; mirrors the auth callback guard.
function safeNextPath(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : ""
  return next.startsWith("/") && !next.startsWith("//") && next !== "/login" && next !== "/signup"
    ? next
    : "/"
}

function authError(error: { code?: string; message: string }) {
  const friendly = AUTH_FRIENDLY[error.code ?? ""] ?? AUTH_GENERIC
  if (friendly === AUTH_GENERIC) {
    console.error("[auth] unexpected auth error:", error.code, error.message)
  }
  return friendly
}

export async function signUp(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const fullName = String(formData.get("fullName") ?? "")

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  })

  const next = safeNextPath(formData.get("next"))
  if (error) {
    redirect(`/signup?error=${encodeURIComponent(authError(error))}${next !== "/" ? `&next=${encodeURIComponent(next)}` : ""}`)
  }
  redirect(`/login?success=${encodeURIComponent("Check your email to confirm your account")}${next !== "/" ? `&next=${encodeURIComponent(next)}` : ""}`)
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    redirect(`/login?error=${encodeURIComponent(authError(error))}`)
  }
  revalidatePath("/", "layout")
  redirect(safeNextPath(formData.get("next")))
}

export async function signInWithGoogle(formData: FormData) {
  const supabase = await createClient()
  const next = safeNextPath(formData.get("next"))
  const redirectTo = await getOAuthRedirectTo()
  if (!redirectTo) {
    console.error("[auth] google sign-in skipped: no site URL configured")
    redirect(`/login?error=${encodeURIComponent(AUTH_GENERIC)}`)
  }
  const callbackUrl =
    next === "/" ? redirectTo : `${redirectTo}?next=${encodeURIComponent(next)}`
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl },
  })
  if (error) {
    console.error("[auth] google sign-in failed:", error.code, error.message)
    redirect(`/login?error=${encodeURIComponent(AUTH_GENERIC)}`)
  }
  redirect(data.url)
}

// Never trust the Origin header for OAuth redirects. Prefer an explicit site
// URL (deploy platforms set NEXT_PUBLIC_SITE_URL / NEXT_PUBLIC_VERCEL_URL);
// fall back to the request origin only after sanity-checking it, because
// Supabase only allows registered redirect URLs anyway (defense in depth).
async function getOAuthRedirectTo(): Promise<string | null> {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_VERCEL_URL
  if (explicit) {
    const base = explicit.startsWith("http") ? explicit : `https://${explicit}`
    return `${base.replace(/\/$/, "")}/auth/callback`
  }
  const origin = (await headers()).get("origin")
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

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/")
}