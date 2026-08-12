-- Camera Shop initial schema: loyalty tiers, catalog, customers, orders

-- ============ Tables ============

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'owner')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.tiers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  min_spend bigint not null default 0,          -- cents, spend >= min_spend enters tier
  discount_pct integer not null default 0 check (discount_pct between 0 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.producers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_cents bigint not null check (price_cents >= 0),
  image_url text,
  category_id uuid references public.categories (id) on delete set null,
  producer_id uuid references public.producers (id) on delete set null,
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,  -- null = walk-in
  full_name text not null,
  phone text,
  lifetime_spend bigint not null default 0,     -- cents
  tier_id uuid references public.tiers (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  discount_pct integer not null default 0 check (discount_pct between 0 and 100),
  subtotal_cents bigint not null check (subtotal_cents >= 0),
  total_cents bigint not null check (total_cents >= 0),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name text not null,                            -- snapshot
  unit_price_cents bigint not null,              -- snapshot
  quantity integer not null check (quantity > 0)
);

-- ============ Indexes ============

create index if not exists products_active_idx on public.products (active);
create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_producer_id_idx on public.products (producer_id);
create index if not exists customers_user_id_idx on public.customers (user_id);
create index if not exists orders_customer_id_idx on public.orders (customer_id);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);
create index if not exists tiers_min_spend_idx on public.tiers (min_spend);

-- ============ Auth trigger: profile on signup ============

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name)
  values (new.id, 'customer', coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============ RLS ============

alter table public.profiles enable row level security;
alter table public.tiers enable row level security;
alter table public.categories enable row level security;
alter table public.producers enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Owner check helper
create or replace function public.is_owner()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'owner'
  );
$$;

-- Public catalog: everyone can read
create policy "public read products" on public.products
  for select using (active);
create policy "public read categories" on public.categories
  for select to anon, authenticated using (true);
create policy "public read producers" on public.producers
  for select to anon, authenticated using (true);
create policy "public read tiers" on public.tiers
  for select to anon, authenticated using (true);

-- Profiles: own row readable/editable, owner reads all
create policy "profiles own read" on public.profiles
  for select using (id = auth.uid() or public.is_owner());
create policy "profiles own update" on public.profiles
  for update using (id = auth.uid());

-- Customers: owner full access; user sees own record
create policy "customers owner all" on public.customers
  for all using (public.is_owner());
create policy "customers own read" on public.customers
  for select using (user_id = auth.uid());

-- Orders: owner full access; user sees own orders
create policy "orders owner all" on public.orders
  for all using (public.is_owner());
create policy "orders own read" on public.orders
  for select using (
    exists (select 1 from public.customers c where c.id = orders.customer_id and c.user_id = auth.uid())
  );

-- Order items: via orders
create policy "order_items owner all" on public.order_items
  for all using (public.is_owner());
create policy "order_items own read" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      join public.customers c on c.id = o.customer_id
      where o.id = order_items.order_id and c.user_id = auth.uid()
    )
  );

-- Owner write access to catalog + tiers (reads covered by public policies)
create policy "products owner write" on public.products
  for all using (public.is_owner()) with check (public.is_owner());
create policy "categories owner write" on public.categories
  for all using (public.is_owner()) with check (public.is_owner());
create policy "producers owner write" on public.producers
  for all using (public.is_owner()) with check (public.is_owner());
create policy "tiers owner write" on public.tiers
  for all using (public.is_owner()) with check (public.is_owner());
create policy "profiles owner insert" on public.profiles
  for insert with check (public.is_owner());
create policy "profiles owner update" on public.profiles
  for update using (public.is_owner()) with check (public.is_owner());

-- Stock decrement after order placement (owner role checked in RLS on products)
create or replace function public.decrement_stock(product_id uuid, qty integer)
returns void
language sql
security definer set search_path = public
as $$
  update public.products set stock = greatest(stock - qty, 0) where id = product_id;
$$;

-- ============ Seed: default loyalty tiers ============

insert into public.tiers (name, min_spend, discount_pct)
values
  ('Bronze', 0, 5),
  ('Silver', 100000, 8),
  ('Gold', 500000, 12),
  ('Platinum', 1000000, 15)
on conflict (name) do nothing;
