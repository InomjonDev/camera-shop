/** Only allow same-origin relative paths (defense in depth against
 * open-redirects when a `next` param is echoed into a redirect target). */
export function toSafeNext(value: FormDataEntryValue | null | undefined): string {
  const next = typeof value === "string" ? value : ""
  return next.startsWith("/") && !next.startsWith("//") &&
    next !== "/login" && next !== "/signup"
    ? next
    : "/"
}