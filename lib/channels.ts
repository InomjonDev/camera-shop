export function channelCode(id: string) {
  const n = Number(id.replace(/-/g, "").slice(-6)) || 31
  return `CAM-${String(n % 1000).padStart(3, "0")}`
}