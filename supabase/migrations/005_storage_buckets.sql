-- Storage buckets for restaurant assets and product images
insert into storage.buckets (id, name, public)
values ('restaurant-assets', 'restaurant-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- restaurant-assets: public read
create policy "restaurant_assets_public_read" on storage.objects
  for select using (bucket_id = 'restaurant-assets');

create policy "restaurant_assets_manager_insert" on storage.objects
  for insert with check (
    bucket_id = 'restaurant-assets'
    and public.is_manager((storage.foldername(name))[1]::uuid)
  );

create policy "restaurant_assets_manager_update" on storage.objects
  for update using (
    bucket_id = 'restaurant-assets'
    and public.is_manager((storage.foldername(name))[1]::uuid)
  );

create policy "restaurant_assets_manager_delete" on storage.objects
  for delete using (
    bucket_id = 'restaurant-assets'
    and public.is_manager((storage.foldername(name))[1]::uuid)
  );

-- product-images: public read
create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "product_images_manager_insert" on storage.objects
  for insert with check (
    bucket_id = 'product-images'
    and public.is_manager((storage.foldername(name))[1]::uuid)
  );

create policy "product_images_manager_update" on storage.objects
  for update using (
    bucket_id = 'product-images'
    and public.is_manager((storage.foldername(name))[1]::uuid)
  );

create policy "product_images_manager_delete" on storage.objects
  for delete using (
    bucket_id = 'product-images'
    and public.is_manager((storage.foldername(name))[1]::uuid)
  );
