import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Checkout",
  description: "Confirm your camera pickups at Sentinel Security.",
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}