-- Product image uploads: public storage bucket, write access restricted to the shop owner.
-- MIME list must stay in sync with PRODUCT_IMAGES_ALLOWED_TYPES in lib/storage.ts
-- (client converts HEIC/HEIF to JPEG before upload, so they don't need to be allowed here).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do nothing;

-- Anyone can view product photos (bucket is public too, this covers the Data API).
create policy "product images public read" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

-- Only the shop owner can upload / replace / delete product photos.
create policy "product images owner insert" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_owner());

create policy "product images owner update" on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_owner())
  with check (bucket_id = 'product-images' and public.is_owner());

create policy "product images owner delete" on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_owner());