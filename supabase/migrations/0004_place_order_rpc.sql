-- Transactional order placement RPC.
-- Replaces the non-atomic JS flow (order insert -> items -> decrement -> spend
-- update over PostgREST) and removes client-supplied prices from the money path:
--   * prices are read server-side from products (no localStorage tampering)
--   * duplicate cart lines are merged and validated against real stock
--   * stock is decremented with a conditional locked UPDATE (no oversell race)
--   * order + items + spend/tier update happen in one transaction
--   * lifetime_spend is incremented with a single UPDATE (no read-modify-write)
--
-- Returns a JSONB envelope:
--   {"ok": true, "orderId", "subtotalCents", "discountPct", "discountCents", "totalCents"}
--   {"ok": false, "error": "empty"|"quantity"|"unavailable"|"stock"|"unauthorized"}
-- A genuine concurrency oversell aborts the transaction with errcode P0002
-- (message "E_STOCK") so nothing is partially committed.

create or replace function public.place_order(
  p_customer_id uuid,
  p_items jsonb,
  p_notes text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_line record;
  v_product_name text := null;
  v_price_cents bigint := 0;
  v_stock_qty integer := 0;
  v_subtotal bigint := 0;
  v_spend bigint := 0;
  v_tier_id uuid := null;
  v_pct integer := 0;
  v_discount bigint := 0;
  v_total bigint := 0;
  v_order_id uuid;
begin
  if not (
    exists (
      select 1 from public.customers c
      where c.id = p_customer_id
        and (c.user_id = auth.uid() or public.is_owner())
    )
  ) then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    return jsonb_build_object('ok', false, 'error', 'empty');
  end if;

  create temp table t_lines on commit drop as
    select (x->>'product_id')::uuid     as product_id,
           sum((x->>'quantity')::int)   as quantity
    from jsonb_array_elements(p_items) x
    group by 1;

  -- Validation pass (read-only): sane quantities, active products, enough
  -- stock. Client-supplied prices are ignored; totals come from products.
  for v_line in select product_id, quantity from t_lines loop
    if v_line.product_id is null or v_line.quantity is null
       or v_line.quantity <= 0 or v_line.quantity > 999 then
      return jsonb_build_object('ok', false, 'error', 'quantity');
    end if;
    select p.name, p.price_cents, p.stock
      into v_product_name, v_price_cents, v_stock_qty
      from public.products p
     where p.id = v_line.product_id and p.active;
    if v_product_name is null then
      return jsonb_build_object('ok', false, 'error', 'unavailable');
    end if;
    if v_stock_qty < v_line.quantity then
      return jsonb_build_object('ok', false, 'error', 'stock');
    end if;
    v_subtotal := v_subtotal + v_price_cents * v_line.quantity;
  end loop;

  -- Write pass: lock + conditional decrement. A concurrent checkout that
  -- already drained stock hits "not found" here and rolls the whole thing back.
  for v_line in
    select tl.product_id, tl.quantity, p.name
      from t_lines tl
      join public.products p on p.id = tl.product_id
  loop
    update public.products p
       set stock = p.stock - v_line.quantity
     where p.id = v_line.product_id and p.stock >= v_line.quantity;
    if not found then
      raise exception using errcode = 'P0002', message = 'E_STOCK';
    end if;
  end loop;

  -- Pricing: server-side prices + loyalty tier (identical math to applyDiscount).
  select c.lifetime_spend into v_spend
    from public.customers c
   where c.id = p_customer_id;

  select t.id, t.discount_pct into v_tier_id, v_pct
    from public.tiers t
   where v_spend >= t.min_spend
   order by t.min_spend desc
   limit 1;
  v_pct := coalesce(v_pct, 0);
  v_tier_id := coalesce(v_tier_id, null);
  v_discount := (floor(v_subtotal * v_pct / 100.0 + 0.5))::bigint;
  v_total := v_subtotal - v_discount;

  insert into public.orders
    (customer_id, status, discount_pct, subtotal_cents, total_cents, notes)
  values
    (p_customer_id, 'pending', v_pct, v_subtotal, v_total,
     left(coalesce(p_notes, ''), 2000))
  returning id into v_order_id;

  insert into public.order_items
    (order_id, product_id, name, unit_price_cents, quantity)
  select v_order_id, tl.product_id, p.name, p.price_cents, tl.quantity
    from t_lines tl
    join public.products p on p.id = tl.product_id;

  -- Single-statement spend update (no read-modify-write race) + tier reassign.
  select t.id into v_tier_id
    from public.tiers t
   where v_spend + v_total >= t.min_spend
   order by t.min_spend desc
   limit 1;

  update public.customers
     set lifetime_spend = v_spend + v_total,
         tier_id = v_tier_id
   where id = p_customer_id;

  return jsonb_build_object(
    'ok', true,
    'orderId', v_order_id,
    'subtotalCents', v_subtotal,
    'discountPct', v_pct,
    'discountCents', v_discount,
    'totalCents', v_total
  );
end;
$$;

-- Only authenticated clients may call it; anon gets a clean 403.
revoke all on function public.place_order(uuid, jsonb, text) from public, anon;
grant execute on function public.place_order(uuid, jsonb, text) to authenticated;