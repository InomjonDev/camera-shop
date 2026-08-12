-- Production hardening: close self-service privilege escalation paths.
-- Found during the production-readiness audit:
--   * "profiles own update" had no WITH CHECK -> user could set own role = 'owner'
--   * "customers own update" let users rewrite lifetime_spend / tier_id
--   * "orders own update" let users mark own orders 'paid' / rewrite totals
--   * "order_items own insert" let users poison own orders with fake lines
--   * decrement_stock() was an unauthenticated SECURITY DEFINER RPC (anyone
--     could zero/inflate stock) -- replaced by transactional place_order() RPC.

-- 1. Profiles: own update must never change role.
drop policy if exists "profiles own update" on public.profiles;
create policy "profiles own update" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role = 'customer');

-- 2. Customers: users only ever need their own row for reads (and inserts).
--    All writes now happen server-side inside place_order() (security definer).
drop policy if exists "customers own update" on public.customers;

-- 3. Orders: users must never update orders; only the owner does via admin.
drop policy if exists "orders own update" on public.orders;

-- 4. Order items: user inserts are unnecessary (place_order writes them),
--    and allowed fake-line poisoning.
drop policy if exists "order_items own insert" on public.order_items;

-- 5. Remove the unauthenticated stock RPC. Superseded by place_order().
--    (Dropping a function also removes its execute grants.)
drop function if exists public.decrement_stock(uuid, integer);