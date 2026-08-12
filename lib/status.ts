export type OrderStatus = "pending" | "paid" | "cancelled"

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  cancelled: "Cancelled",
}

export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "border-primary/40 bg-primary/10 text-primary",
  paid: "border-accent/40 bg-accent/10 text-accent",
  cancelled: "border-red-500/40 bg-red-500/10 text-red-400",
}

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  paid: "#34d399",
  pending: "#38bdf8",
  cancelled: "#f87171",
}