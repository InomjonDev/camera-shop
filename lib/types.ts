export type Profile = {
  id: string
  role: "customer" | "owner"
  full_name: string | null
  phone: string | null
}

export type Tier = {
  id: string
  name: string
  min_spend: number
  discount_pct: number
}

export type Category = {
  id: string
  name: string
  slug: string
}

export type Producer = {
  id: string
  name: string
}

export type Product = {
  id: string
  name: string
  description: string
  price_cents: number
  image_url: string | null
  category_id: string | null
  producer_id: string | null
  stock: number
  active: boolean
  created_at: string
  category?: Pick<Category, "name"> | null
  producer?: Pick<Producer, "name"> | null
}

export type Customer = {
  id: string
  user_id: string | null
  full_name: string
  phone: string | null
  lifetime_spend: number
  tier_id: string | null
  tier?: Pick<Tier, "name" | "discount_pct"> | null
}

export type Order = {
  id: string
  customer_id: string
  status: "pending" | "paid" | "cancelled"
  discount_pct: number
  subtotal_cents: number
  total_cents: number
  notes: string
  created_at: string
  customer?: Pick<Customer, "full_name"> | null
}

export type OrderItem = {
  id: string
  order_id: string
  product_id: string | null
  name: string
  unit_price_cents: number
  quantity: number
}

export type CartItem = {
  productId: string
  name: string
  priceCents: number
  imageUrl: string | null
  quantity: number
}

export type CheckoutInfo = {
  customerId: string
  fullName: string
  tierName: string | null
  discountPct: number
}
