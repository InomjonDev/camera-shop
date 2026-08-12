import { ORDER_STATUS_BADGE, ORDER_STATUS_LABEL } from "@/lib/status"

type Props = {
  status: string
  className?: string
}

export function OrderStatusBadge({ status, className = "" }: Props) {
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
        ORDER_STATUS_BADGE[status as keyof typeof ORDER_STATUS_BADGE] ??
        "border-primary/40 bg-primary/10 text-primary"
      } ${className}`}
    >
      {ORDER_STATUS_LABEL[status as keyof typeof ORDER_STATUS_LABEL] ?? status}
    </span>
  )
}