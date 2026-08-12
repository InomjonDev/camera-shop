-- Multiple photos per product: product_images holds all photos in display
-- order; products.image_url stays as the cover (first photo) for catalog cards.

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_id_idx on public.product_images (product_id);

alter table public.product_images enable row level security;

-- Photos are in the public bucket, so everyone can read the URLs.
create policy "product_images public read" on public.product_images
  for select
  to anon, authenticated
  using (true);

-- Only the shop owner manages product photos.
create policy "product_images owner insert" on public.product_images
  for insert
  to authenticated
  with check (public.is_owner());

create policy "product_images owner update" on public.product_images
  for update
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

create policy "product_images owner delete" on public.product_images
  for delete
  to authenticated
  using (public.is_owner());

-- Backfill: existing covers become the first photo so the gallery is the
-- single source of truth from now on.
insert into public.product_images (product_id, url, position)
select id, image_url, 0
from public.products
where image_url is not null;