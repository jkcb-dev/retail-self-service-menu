-- =========================================================
-- 001_initial_schema.sql
-- Menu Platform — schema inicial, RLS, funciones, realtime
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------- Enums ----------
create type public.member_role as enum ('owner', 'manager', 'staff');
create type public.order_status as enum ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled');

-- ---------- Tablas ----------

create table public.restaurants (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text,
  logo_url    text,
  cover_url   text,
  country     text not null check (country ~ '^[A-Z]{2}$'),
  currency    text not null check (currency ~ '^[A-Z]{3}$'),
  timezone    text not null default 'UTC',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.restaurant_members (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  role          public.member_role not null default 'staff',
  created_at    timestamptz not null default now(),
  unique (restaurant_id, user_id)
);

create table public.menu_categories (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  description   text,
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.products (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  category_id   uuid references public.menu_categories (id) on delete set null,
  name          text not null check (char_length(name) between 1 and 120),
  description   text,
  price         numeric(10,2) not null check (price >= 0),
  image_url     text,
  is_available  boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.orders (
  id             uuid primary key default gen_random_uuid(),
  restaurant_id  uuid not null references public.restaurants (id) on delete cascade,
  customer_name  text not null check (char_length(customer_name) between 1 and 120),
  customer_note  text,
  table_ref      text,
  status         public.order_status not null default 'pending',
  total          numeric(10,2) not null default 0 check (total >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders (id) on delete cascade,
  product_id    uuid references public.products (id) on delete set null,
  product_name  text not null,
  unit_price    numeric(10,2) not null check (unit_price >= 0),
  quantity      int not null check (quantity > 0),
  subtotal      numeric(10,2) generated always as (unit_price * quantity) stored,
  note          text,
  created_at    timestamptz not null default now()
);

-- ---------- Índices ----------
create index idx_restaurant_members_restaurant_id on public.restaurant_members (restaurant_id);
create index idx_restaurant_members_user_id       on public.restaurant_members (user_id);
create index idx_menu_categories_restaurant_id     on public.menu_categories (restaurant_id);
create index idx_products_restaurant_id            on public.products (restaurant_id);
create index idx_products_category_id              on public.products (category_id);
create index idx_orders_restaurant_id               on public.orders (restaurant_id);
create index idx_orders_restaurant_status           on public.orders (restaurant_id, status);
create index idx_orders_created_at                  on public.orders (created_at desc);
create index idx_order_items_order_id               on public.order_items (order_id);

-- ---------- trigger updated_at ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_restaurants_updated_at      before update on public.restaurants      for each row execute function public.set_updated_at();
create trigger trg_menu_categories_updated_at  before update on public.menu_categories  for each row execute function public.set_updated_at();
create trigger trg_products_updated_at         before update on public.products         for each row execute function public.set_updated_at();
create trigger trg_orders_updated_at           before update on public.orders           for each row execute function public.set_updated_at();

-- ---------- trigger de creación automática de profiles ----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'avatar_url');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Funciones helper para RLS ----------
create or replace function public.is_member(restaurant_id uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.restaurant_members rm
    where rm.restaurant_id = is_member.restaurant_id and rm.user_id = auth.uid()
  );
$$;

create or replace function public.is_manager(restaurant_id uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.restaurant_members rm
    where rm.restaurant_id = is_manager.restaurant_id
      and rm.user_id = auth.uid() and rm.role in ('owner', 'manager')
  );
$$;

grant execute on function public.is_member(uuid)  to anon, authenticated;
grant execute on function public.is_manager(uuid) to anon, authenticated;

-- ---------- RPC atómico: crear restaurante + owner ----------
create or replace function public.create_restaurant_with_owner(
  p_name text, p_slug text, p_country text, p_currency text,
  p_timezone text default 'UTC', p_description text default null
)
returns public.restaurants
language plpgsql security definer set search_path = public as $$
declare
  v_restaurant public.restaurants;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.restaurants (name, slug, country, currency, timezone, description)
  values (p_name, p_slug, p_country, p_currency, p_timezone, p_description)
  returning * into v_restaurant;

  insert into public.restaurant_members (restaurant_id, user_id, role)
  values (v_restaurant.id, auth.uid(), 'owner');

  return v_restaurant;
end;
$$;

grant execute on function public.create_restaurant_with_owner(text, text, text, text, text, text) to authenticated;

-- ---------- RLS ----------
alter table public.restaurants        enable row level security;
alter table public.profiles           enable row level security;
alter table public.restaurant_members enable row level security;
alter table public.menu_categories    enable row level security;
alter table public.products           enable row level security;
alter table public.orders             enable row level security;
alter table public.order_items        enable row level security;

-- restaurants: sin política INSERT directa (todo pasa por el RPC, que es SECURITY DEFINER)
create policy restaurants_select on public.restaurants for select using (is_active = true or public.is_member(id));
create policy restaurants_update on public.restaurants for update using (public.is_manager(id)) with check (public.is_manager(id));

-- profiles
create policy profiles_select on public.profiles for select using (true);
create policy profiles_update_own on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- restaurant_members (mutaciones: solo owner)
create policy restaurant_members_select on public.restaurant_members for select using (public.is_member(restaurant_id));
create policy restaurant_members_insert on public.restaurant_members for insert with check (
  exists (select 1 from public.restaurant_members rm where rm.restaurant_id = restaurant_members.restaurant_id and rm.user_id = auth.uid() and rm.role = 'owner')
);
create policy restaurant_members_update on public.restaurant_members for update using (
  exists (select 1 from public.restaurant_members rm where rm.restaurant_id = restaurant_members.restaurant_id and rm.user_id = auth.uid() and rm.role = 'owner')
);
create policy restaurant_members_delete on public.restaurant_members for delete using (
  exists (select 1 from public.restaurant_members rm where rm.restaurant_id = restaurant_members.restaurant_id and rm.user_id = auth.uid() and rm.role = 'owner')
);

-- menu_categories
create policy menu_categories_select on public.menu_categories for select using (is_active = true or public.is_member(restaurant_id));
create policy menu_categories_insert on public.menu_categories for insert with check (public.is_manager(restaurant_id));
create policy menu_categories_update on public.menu_categories for update using (public.is_manager(restaurant_id)) with check (public.is_manager(restaurant_id));
create policy menu_categories_delete on public.menu_categories for delete using (public.is_manager(restaurant_id));

-- products
create policy products_select on public.products for select using (is_available = true or public.is_member(restaurant_id));
create policy products_insert on public.products for insert with check (public.is_manager(restaurant_id));
create policy products_update on public.products for update using (public.is_manager(restaurant_id)) with check (public.is_manager(restaurant_id));
create policy products_delete on public.products for delete using (public.is_manager(restaurant_id));

-- orders
create policy orders_insert_anyone on public.orders for insert with check (true);
create policy orders_select_members on public.orders for select using (public.is_member(restaurant_id));
create policy orders_update_members on public.orders for update using (public.is_member(restaurant_id)) with check (public.is_member(restaurant_id));

-- order_items (sin restaurant_id propio: se sube por join a orders)
create policy order_items_insert_anyone on public.order_items for insert with check (true);
create policy order_items_select_members on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_items.order_id and public.is_member(o.restaurant_id))
);

-- ---------- Grants ----------
grant usage on schema public to anon, authenticated;
grant select on public.restaurants, public.menu_categories, public.products to anon;
grant insert on public.orders, public.order_items to anon;
grant select, insert, update on public.restaurants to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.restaurant_members to authenticated;
grant select, insert, update, delete on public.menu_categories to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;

-- ---------- Realtime ----------
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_items;
