import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { signUp, signInWithGoogle } from "@/app/auth/actions"
import { Reveal } from "@/components/reveal"
import { first } from "@/lib/utils"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false },
  description: "Create a Sentinel Security account for checkout, orders and loyalty discounts.",
}

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function SignupPage({ searchParams }: Props) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) redirect("/")

  const error = first((await searchParams).error)
  const nextParam = first((await searchParams).next) ?? ""
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/"

  return (
    <Reveal className="mx-auto max-w-sm px-4 py-20">
      <div className="rounded-2xl border border-edge bg-surface/60 p-6 backdrop-blur-sm">
        <p className="mb-2 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
          Sentinel.security
        </p>
        <h1 className="mb-6 text-center font-display text-3xl font-bold tracking-tight">
          Create account
        </h1>

        {error && (
          <p className="mb-4 rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </p>
        )}

        <form action={signUp} className="space-y-3">
          <input type="hidden" name="next" value={next} />
          <input
            name="fullName"
            autoComplete="name"
            aria-label="Full name"
            placeholder="Full name"
            className="w-full rounded-md border border-edge bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary"
          />
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-label="Email"
            placeholder="Email"
            className="w-full rounded-md border border-edge bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary"
          />
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            aria-label="Password"
            placeholder="Password (min 6 characters)"
            className="w-full rounded-md border border-edge bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-accent px-4 py-2.5 font-semibold text-background transition hover:bg-accent/85 active:scale-[0.99]"
          >
            Create account
          </button>
        </form>

        <form action={signInWithGoogle} className="mt-3">
          <input type="hidden" name="next" value={next} />
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-edge px-4 py-2.5 font-medium text-zinc-300 transition hover:border-primary/50 hover:text-primary active:scale-[0.99]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52Z" />
            </svg>
            Continue with Google
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href={`/login${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-primary underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </Reveal>
  )
}