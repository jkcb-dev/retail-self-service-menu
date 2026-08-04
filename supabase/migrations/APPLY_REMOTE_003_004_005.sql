-- Combined production migrations 003 + 004 + 005
-- Paste into Supabase Dashboard → SQL Editor → Run

-- ========== 003 invite members ==========
create or replace function public.invite_member_by_email(
  p_restaurant_id uuid,
  p_email text,
  p_role public.member_role
)
returns public.restaurant_members
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_member public.restaurant_members;
begin
  if p_role = 'owner' then
    raise exception 'Cannot invite with owner role via this function';
  end if;

  if not exists (
    select 1 from public.restaurant_members rm
    where rm.restaurant_id = p_restaurant_id
      and rm.user_id = auth.uid()
      and rm.role = 'owner'
  ) then
    raise exception 'Only the owner can invite members';
  end if;

  select id into v_user_id from auth.users where email = lower(trim(p_email));

  if v_user_id is null then
    raise exception 'No existe una cuenta con ese correo. Pídele que se registre primero en /register.';
  end if;

  insert into public.restaurant_members (restaurant_id, user_id, role)
  values (p_restaurant_id, v_user_id, p_role)
  on conflict (restaurant_id, user_id) do update set role = excluded.role
  returning * into v_member;

  return v_member;
end;
$$;

grant execute on function public.invite_member_by_email(uuid, text, public.member_role) to authenticated;

-- ========== 004 rate limit ==========
create table if not exists public.order_rate_limits (
  ip_hash text primary key,
  window_start timestamptz not null default now(),
  request_count int not null default 1
);

alter table public.order_rate_limits enable row level security;

create or replace function public.check_order_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.order_rate_limits;
  v_max_requests int := 5;
  v_window_seconds int := 60;
begin
  select * into v_row from public.order_rate_limits where ip_hash = p_ip_hash for update;

  if v_row.ip_hash is null then
    insert into public.order_rate_limits (ip_hash) values (p_ip_hash);
    return true;
  end if;

  if now() - v_row.window_start > (v_window_seconds || ' seconds')::interval then
    update public.order_rate_limits
      set window_start = now(), request_count = 1
      where ip_hash = p_ip_hash;
    return true;
  end if;

  if v_row.request_count >= v_max_requests then
    return false;
  end if;

  update public.order_rate_limits
    set request_count = request_count + 1
    where ip_hash = p_ip_hash;
  return true;
end;
$$;

grant execute on function public.check_order_rate_limit(text) to service_role;

comment on table public.order_rate_limits is
  'IP hash rate limits for public orders. Purge rows older than 1 day periodically (manual or cron).';

-- ========== 005 storage ==========
insert into storage.buckets (id, name, public)
values ('restaurant-assets', 'restaurant-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "restaurant_assets_public_read" on storage.objects;
drop policy if exists "restaurant_assets_manager_insert" on storage.objects;
drop policy if exists "restaurant_assets_manager_update" on storage.objects;
drop policy if exists "restaurant_assets_manager_delete" on storage.objects;
drop policy if exists "product_images_public_read" on storage.objects;
drop policy if exists "product_images_manager_insert" on storage.objects;
drop policy if exists "product_images_manager_update" on storage.objects;
drop policy if exists "product_images_manager_delete" on storage.objects;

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
