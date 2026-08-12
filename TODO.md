# Camera Shop — Implementation Plan

Single-seller e-commerce for a camera store with a loyalty program (tiers by total spend), pay-in-store orders, and producer/category filtering.

Stack: Next.js (App Router, TS, Tailwind) + Supabase (Postgres, Auth, Storage). English / USD.

## Loyalty tiers (defaults, editable in admin)
- Bronze: < $1,000 spend → 5%
- Silver: < $5,000 spend → 8%
- Gold: < $10,000 spend → 12%
- Platinum: $10,000+ spend → 15%

---

## 1. Project setup
- [x] The design & plan approved (brainstorming session)
- [x] Scaffold Next.js app (TS + Tailwind + App Router + ESLint) in current dir
- [x] Install `@supabase/supabase-js` and `@supabase/ssr`
- [x] `.env.local` created with placeholders (real Supabase keys pending — see below)
- [x] Dark camera-shop theme (zinc + amber), USD formatting helper (`lib/money.ts`)

> **Pending Supabase connection:** MCP config updated to project `aojwvdwafavtyaidfsez` + OAuth authenticated, but the running opencode session still uses the old config. **Restart opencode**, then I'll fetch real env keys, apply migrations, and seed.

## 2. Database (Supabase migrations)
- [x] Written locally: `supabase/migrations/0001_init.sql` (all tables, RLS, tier seed) + `supabase/seed.sql` (demo catalog + customers)
- [x] Apply migrations to remote DB (after restart: `apply_migration` + seed)
  - tables: profiles, tiers, categories, producers, products, customers, orders, order_items ✓ (in SQL)
  - indexes on FK columns + products.active + customers.user_id ✓ (in SQL)
  - RLS: public read / owner full / customer own + `handle_new_user` trigger + `is_owner()`, `decrement_stock()` ✓ (in SQL)
  - Seed default tiers: Bronze $0/5%, Silver $1k/8%, Gold $5k/12%, Platinum $10k/15% ✓ (in SQL)
  - Applied 2026-08-12. Fixes during QA: `profiles owner write` split into insert/update policies; added `0002_rls_self_service.sql` (customers/orders/order_items own insert+update — missing policies blocked checkout)

## 3. Loyalty engine
- [x] `lib/loyalty.ts`: `getTier`, `applyDiscount`, `getNextTier` — pure functions
- [x] Unit tests — 5 passing (`npm test`)

## 4. Catalog & storefront
- [x] Layout + header nav (Catalog, My Loyalty, Cart, login/user menu, Admin link for owner)
- [x] `/` catalog: grid, filters (producer checkboxes, category radio, price min/max, search), sort (newest/price)
- [x] `/products/[id]`: image, price, stock badge, add-to-cart (disabled when out of stock)
- [x] Cart (context + localStorage): quantities, remove, empty, checkout link

## 5. Checkout & orders
- [x] `/checkout`: items summary, loyalty discount preview, notes, place order
- [x] `lib/orders.ts placeOrder`: stock validation, tier discount, order+items snapshots, stock decrement, spend++ & tier reassign
- [x] Confirmation view on `/orders/[id]?placed=1` ("pay in store")
- [x] `/orders`: order list with status + details

## 6. Auth
- [x] Login / signup pages (email + password)
- [x] Google OAuth server action + `/auth/callback` route — **enabled in Supabase dashboard 2026-08-12**, verified live (Google consent screen reached end-to-end)
- [x] `handle_new_user` trigger → profiles; `getOrCreateCustomer` → customers row
- [x] Logout in header; `proxy.ts` (Next 16) guards /checkout /orders /loyalty /admin with session + owner role (`getClaims` pattern per current Supabase docs)

## 7. My Loyalty page
- [x] Current tier + discount, lifetime spend, progress bar to next tier, tier cards

## 8. Admin panel (`/admin`)
- [x] Layout guard (owner role; proxy + layout double check)
- [x] Dashboard: product/order/pending/customer counts
- [x] Products: add/edit/hide/delete + stock
- [x] Orders: list with items, notes, mark paid / cancel
- [x] Customers: list w/ tier + spend; register walk-in; walk-in order builder (full loyalty logic)
- [x] Tiers manager: edit name/min spend/discount %
- [x] Categories & Producers CRUD

## 9. Data & QA
- [x] `supabase/seed.sql` ready (categories, 6 producers, 12 products w/ images, 4 customers per tier)
- [x] `npm test` ✓, `npm run lint` ✓, `npm run typecheck` ✓, `npm run build` ✓ (all routes + proxy compile)
- [x] Apply migration + seed to remote, then manual QA flow (browse→filter→cart→checkout→order→admin mark paid→spend/tier) — **done 2026-08-12**
  - QA users: `qatester2026@gmail.com` / `testpass123` (customer), `shopowner2026@gmail.com` / `ownerpass123` (owner)
  - Fixed during QA: search/sort form dropped active filters (hidden inputs now preserve producer/category/min/max) in `app/page.tsx`; `toLocaleDateString` + `timeStyle` → `toLocaleString` in `app/orders/[id]/page.tsx`, `app/orders/page.tsx`, `app/admin/orders/page.tsx`; cart hydration mismatch + `react-hooks/set-state-in-effect` → `useSyncExternalStore` in `components/cart-context.tsx`; seed descriptions used literal `\n` → fixed to real newlines (data patched + `seed.sql` uses E'' strings)

## 10. Done
- [x] Update graph (graphify update)
- [x] Final review vs design spec — complete: catalog filters, cart, checkout w/ loyalty discount, order lifecycle (pending→paid/cancelled), spend/tier reassignment, walk-in customer + order builder, tiers/categories/brands CRUD, Google auth, RLS self-service

## 11. Redesign + instant filtering + rebrand (2026-08-12)
- [x] Performance: catalog is now a thin server shell (`app/page.tsx`) that fetches all products/producers/categories once; `components/catalog.tsx` client component filters/sorts/searches instantly in memory (`useMemo`) and syncs the URL via `router.replace` — **no server round-trip on filter clicks**
- [x] Rebrand: photo cameras → **security cameras (CCTV)** — "Sentinel.security". Seed now upserts (CAUTION: `on conflict do update` so re-seeding replaces demo content) with Hikvision/Dahua/Axis/Reolink/Bosch/TP-Link VIGI; categories: IP Cameras, Dome & Bullet, NVR & Accessories; 12 CCTV products with real specs, `image_url = NULL` (designed CAM-channel SVG tiles — no external image loading)
- [x] Design system rebuilt per ui-ux-pro-max + frontend-design: dark control-room palette (bg #05080C, surface #0B1118, edge #1B2733, primary sky #38BDF8, accent green #34D399), Inter + Space Grotesk + JetBrains Mono, mono "CAM-###/LIVE" card metadata, custom confirm modal replaces `window.confirm` (admin-action-button)
- [x] All pages redesigned: catalog, product detail, cart, checkout, login/signup, loyalty, orders, order detail, admin (layout/dashboard/products/orders/customers/tiers/catalog), header, cart button w/ count badge
- [x] Verified: `npm run lint` ✓, `typecheck` ✓, `test` (5/5) ✓, `build` ✓; browser QA — instant brand filter w/ URL sync, search + empty state + result counter, add-to-cart + cart, owner admin, custom confirm dialog, no console/dev errors

## 12. Product image uploads (2026-08-12)
- [x] Supabase Storage bucket `product-images` (public read, owner-only write via RLS, 5 MB cap, JPEG/PNG/WebP/GIF/AVIF) — migration `0005_product_images_storage.sql`
- [x] Owner-guarded upload endpoint `/admin/products/upload` (route handler, size/MIME validation, UUID paths)
- [x] Admin upload control replaces the Image URL field: pick from device, live previews, progress bar, HEIC→JPEG auto-conversion for iPhone photos, per-photo remove
- [x] **Multiple photos per product**: `product_images` table (migration `0006`) + gallery on product detail (thumbnails, click to switch); `products.image_url` kept as cover = first photo
- [x] Cleanup: replaced/removed/deleted images removed from storage automatically
- [x] UX: add/edit form fully resets after successful create (incl. photos), spinner while uploading/saving, success/error toast, submit disabled while busy
- [x] Verified: tests 31/31 ✓, lint ✓, typecheck ✓, build ✓; browser QA — 2-photo create → toast + form reset → gallery thumbnails + switch, photo removal cleanup, delete cleanup; RLS verified (customer upload → 403)