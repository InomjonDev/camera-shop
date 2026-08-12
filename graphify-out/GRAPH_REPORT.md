# Graph Report - camera-shop  (2026-08-12)

## Corpus Check
- 71 files · ~18,581 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 296 nodes · 605 edges · 22 communities (18 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- createClient
- devDependencies
- db.ts
- cart-context.tsx
- formatUSD
- types.ts
- compilerOptions
- server.ts
- Camera Shop — Implementation Plan
- walk-in-order-form.tsx
- proxy.ts
- README.md
- AGENTS.md
- eslint.config.mjs
- next.config.ts
- postcss.config.mjs
- getOwnerRole

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 64 edges
2. `formatUSD()` - 27 edges
3. `compilerOptions` - 16 edges
4. `requireOwner()` - 14 edges
5. `PageTransition()` - 14 edges
6. `Camera Shop — Implementation Plan` - 13 edges
7. `getTier()` - 10 edges
8. `LoyaltyPage()` - 9 edges
9. `useCart()` - 9 edges
10. `getTiers()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `LowStockCard()` --calls--> `createClient()`  [EXTRACTED]
  app/admin/page.tsx → lib/supabase/server.ts
- `AdminDashboard()` --calls--> `createClient()`  [EXTRACTED]
  app/admin/page.tsx → lib/supabase/server.ts
- `AdminProductsPage()` --calls--> `createClient()`  [EXTRACTED]
  app/admin/products/page.tsx → lib/supabase/server.ts
- `CatalogPage()` --calls--> `createClient()`  [EXTRACTED]
  app/page.tsx → lib/supabase/server.ts
- `createWalkInOrder()` --calls--> `placeOrder()`  [EXTRACTED]
  app/admin/actions.ts → lib/orders.ts

## Import Cycles
- 1-file cycle: `components/catalog.tsx -> components/catalog.tsx`

## Communities (22 total, 4 thin omitted)

### Community 0 - "createClient"
Cohesion: 0.13
Nodes (28): createCategory(), createProducer(), createProduct(), createWalkInCustomer(), createWalkInOrder(), deleteCategory(), deleteProducer(), deleteProduct() (+20 more)

### Community 1 - "devDependencies"
Cohesion: 0.07
Nodes (27): dependencies, motion, next, react, react-dom, @supabase/ssr, @supabase/supabase-js, devDependencies (+19 more)

### Community 2 - "db.ts"
Cohesion: 0.20
Nodes (21): checkoutAction(), getCheckoutInfo(), CheckoutInfo, CheckoutPage(), LoyaltyPage(), previousMin(), OrdersPage(), assignTier() (+13 more)

### Community 3 - "cart-context.tsx"
Cohesion: 0.09
Nodes (21): signOut(), inter, jetbrainsMono, metadata, spaceGrotesk, AddToCart(), CartButton(), CartContext (+13 more)

### Community 4 - "formatUSD"
Cohesion: 0.10
Nodes (22): AdminOrdersPage(), AdminDashboard(), LowStockCard(), RevenueCard(), startOfDay(), STATUS_COLORS, AdminProductsPage(), first() (+14 more)

### Community 5 - "types.ts"
Cohesion: 0.15
Nodes (18): Catalog(), CatalogFilters(), Props, parseFilters(), Props, SORTS, SortValue, toSearch() (+10 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "server.ts"
Cohesion: 0.22
Nodes (12): AUTH_FRIENDLY, authError(), signIn(), signInWithGoogle(), signUp(), first(), LoginPage(), Props (+4 more)

### Community 8 - "Camera Shop — Implementation Plan"
Cohesion: 0.14
Nodes (13): 10. Done, 11. Redesign + instant filtering + rebrand (2026-08-12), 1. Project setup, 2. Database (Supabase migrations), 3. Loyalty engine, 4. Catalog & storefront, 5. Checkout & orders, 6. Auth (+5 more)

### Community 9 - "walk-in-order-form.tsx"
Cohesion: 0.24
Nodes (5): CartPage(), glyphFor(), ProductImage(), Props, channelCode()

### Community 10 - "proxy.ts"
Cohesion: 0.60
Nodes (3): updateSession(), config, proxy()

### Community 11 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 18 - "getOwnerRole"
Cohesion: 0.12
Nodes (6): AdminActionButton(), Props, Option, ProductRow, AnimatedModal(), IconDeleteButton()

## Knowledge Gaps
- **97 isolated node(s):** `STATUS_COLORS`, `AUTH_FRIENDLY`, `CheckoutInfo`, `inter`, `spaceGrotesk` (+92 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createClient()` connect `createClient` to `db.ts`, `cart-context.tsx`, `formatUSD`, `server.ts`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Why does `formatUSD()` connect `formatUSD` to `createClient`, `db.ts`, `types.ts`, `walk-in-order-form.tsx`, `getOwnerRole`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Why does `PageTransition()` connect `formatUSD` to `createClient`, `db.ts`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `STATUS_COLORS`, `AUTH_FRIENDLY`, `CheckoutInfo` to the rest of the system?**
  _97 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createClient` be split into smaller, more focused modules?**
  _Cohesion score 0.1349206349206349 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Should `cart-context.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0873440285204991 - nodes in this community are weakly interconnected._