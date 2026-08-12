-- Allow users to self-service their own customer record and orders
-- (found missing during remote QA: owner-only write policies blocked checkout)

create policy "customers own insert" on public.customers
  for insert with check (user_id = auth.uid());
create policy "customers own update" on public.customers
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "orders own insert" on public.orders
  for insert with check (
    exists (select 1 from public.customers c where c.id = customer_id and c.user_id = auth.uid())
  );
create policy "orders own update" on public.orders
  for update using (
    exists (select 1 from public.customers c where c.id = customer_id and c.user_id = auth.uid())
  );

create policy "order_items own insert" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      join public.customers c on c.id = o.customer_id
      where o.id = order_id and c.user_id = auth.uid()
    )
  );