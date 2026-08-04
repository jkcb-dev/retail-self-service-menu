-- =========================================================
-- pgTAP tests for RLS policies, helper functions, and RPCs
-- Run with: supabase test db
-- =========================================================

begin;
select plan(19);

create extension if not exists pgtap with schema extensions;

-- ---------------------------------------------------------------
-- Test helpers
-- ---------------------------------------------------------------
create or replace function test_create_user(p_email text)
returns uuid language plpgsql as $$
declare
  v_id uuid := gen_random_uuid();
begin
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data
  ) values (
    v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    p_email, crypt('test-password', gen_salt('bf')),
    now(), now(), now(), '{}', '{}'
  );
  return v_id;
end;
$$;

create or replace function test_login_as(p_user_id uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user_id)::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

create or replace function test_logout() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{}', true);
  perform set_config('role', 'anon', true);
end;
$$;

create temporary table test_fixtures (key text primary key, value uuid);
-- The role switches to authenticated/anon further down (via test_login_as/test_logout)
-- to exercise RLS, but the temp table is owned by the connecting (superuser) role —
-- without this grant, inserts issued while impersonating authenticated/anon fail with
-- "permission denied for table test_fixtures".
grant all on test_fixtures to authenticated, anon;

insert into test_fixtures values ('owner', test_create_user('owner@test.com'));
insert into test_fixtures values ('outsider', test_create_user('outsider@test.com'));

-- ---------------------------------------------------------------
-- is_member / is_manager: false before any restaurant exists
-- ---------------------------------------------------------------
select test_login_as((select value from test_fixtures where key = 'owner'));

select ok(
  not public.is_member('00000000-0000-0000-0000-000000000001'::uuid),
  'is_member returns false when no membership row exists'
);

-- ---------------------------------------------------------------
-- create_restaurant_with_owner: atomic creation
-- ---------------------------------------------------------------
select public.create_restaurant_with_owner('Pizza House', 'pizza-house', 'MX', 'MXN', 'America/Mexico_City', null);

insert into test_fixtures values ('restaurant_id', (select id from public.restaurants where slug = 'pizza-house'));

select ok(
  exists(select 1 from public.restaurants where slug = 'pizza-house'),
  'create_restaurant_with_owner inserted the restaurant row'
);

select ok(
  exists(
    select 1 from public.restaurant_members
    where restaurant_id = (select value from test_fixtures where key = 'restaurant_id')
      and user_id = (select value from test_fixtures where key = 'owner')
      and role = 'owner'
  ),
  'create_restaurant_with_owner assigned the creating user as owner'
);

select ok(
  public.is_member((select value from test_fixtures where key = 'restaurant_id')),
  'is_member returns true for the restaurant owner'
);

select ok(
  public.is_manager((select value from test_fixtures where key = 'restaurant_id')),
  'is_manager returns true for the restaurant owner'
);

-- ---------------------------------------------------------------
-- is_member / is_manager: false for an unrelated user
-- ---------------------------------------------------------------
select test_login_as((select value from test_fixtures where key = 'outsider'));

select ok(
  not public.is_member((select value from test_fixtures where key = 'restaurant_id')),
  'is_member returns false for a user with no membership row'
);

-- ---------------------------------------------------------------
-- restaurants RLS: active restaurant visible to anyone, inactive hidden from non-members
-- ---------------------------------------------------------------
select test_login_as((select value from test_fixtures where key = 'owner'));
update public.restaurants set is_active = false where slug = 'pizza-house';

select test_logout();

select is(
  (select count(*) from public.restaurants where slug = 'pizza-house'),
  0::bigint,
  'anon cannot see an inactive restaurant they are not a member of'
);

select test_login_as((select value from test_fixtures where key = 'owner'));
update public.restaurants set is_active = true where slug = 'pizza-house';

select test_logout();

select is(
  (select count(*) from public.restaurants where slug = 'pizza-house'),
  1::bigint,
  'anon can see an active restaurant'
);

-- ---------------------------------------------------------------
-- Seed a product for the order tests
-- ---------------------------------------------------------------
select test_login_as((select value from test_fixtures where key = 'owner'));

insert into public.products (restaurant_id, name, price, is_available)
values ((select value from test_fixtures where key = 'restaurant_id'), 'Margherita', 120.00, true);

insert into test_fixtures
select 'product_id', id from public.products where name = 'Margherita';

-- ---------------------------------------------------------------
-- create_order_with_items: price/total derived from products, not client input
-- ---------------------------------------------------------------
select test_logout();

select public.create_order_with_items(
  (select value from test_fixtures where key = 'restaurant_id'),
  'Jane Doe', null, 'Table 4',
  jsonb_build_array(
    jsonb_build_object('product_id', (select value from test_fixtures where key = 'product_id'), 'quantity', 2)
  )
);

-- switch back to a member role to read the order back — anon has no SELECT grant on
-- orders (by design, see 002_orders_flow.sql), so this assertion must run as a member.
select test_login_as((select value from test_fixtures where key = 'owner'));

select is(
  (select total from public.orders where customer_name = 'Jane Doe'),
  240.00::numeric,
  'create_order_with_items computes total from products.price server-side (120.00 x 2), ignoring any client-supplied total'
);

-- ---------------------------------------------------------------
-- create_order_with_items: rejects an unavailable product
-- ---------------------------------------------------------------
select test_login_as((select value from test_fixtures where key = 'owner'));
update public.products set is_available = false where name = 'Margherita';
select test_logout();

select throws_ok(
  format(
    $$select public.create_order_with_items('%s'::uuid, 'John Doe', null, 'Table 5', jsonb_build_array(jsonb_build_object('product_id', '%s'::uuid, 'quantity', 1)))$$,
    (select value from test_fixtures where key = 'restaurant_id'),
    (select value from test_fixtures where key = 'product_id')
  ),
  'P0001',
  null,
  'create_order_with_items rejects an item whose product is not available'
);

-- ---------------------------------------------------------------
-- enforce_order_status_transition: rejects an invalid jump
-- ---------------------------------------------------------------
select test_login_as((select value from test_fixtures where key = 'owner'));

select throws_ok(
  format(
    $$update public.orders set status = 'delivered' where customer_name = 'Jane Doe' and status = 'pending'$$
  ),
  'P0001',
  null,
  'enforce_order_status_transition rejects pending -> delivered directly'
);

update public.orders set status = 'confirmed' where customer_name = 'Jane Doe' and status = 'pending';

select is(
  (select status from public.orders where customer_name = 'Jane Doe')::text,
  'confirmed',
  'enforce_order_status_transition allows the valid pending -> confirmed transition'
);

-- ---------------------------------------------------------------
-- invite_member_by_email
-- ---------------------------------------------------------------
insert into test_fixtures values ('invitee', test_create_user('invitee@test.com'));

-- (a) non-owner cannot invite
select test_login_as((select value from test_fixtures where key = 'outsider'));

select throws_ok(
  format(
    $$select public.invite_member_by_email('%s'::uuid, 'invitee@test.com', 'staff'::public.member_role)$$,
    (select value from test_fixtures where key = 'restaurant_id')
  ),
  'P0001',
  'Only the owner can invite members',
  'invite_member_by_email rejects a non-owner caller'
);

-- (b) owner inviting unknown email
select test_login_as((select value from test_fixtures where key = 'owner'));

select throws_ok(
  format(
    $$select public.invite_member_by_email('%s'::uuid, 'nobody@test.com', 'staff'::public.member_role)$$,
    (select value from test_fixtures where key = 'restaurant_id')
  ),
  'P0001',
  'No existe una cuenta con ese correo. Pídele que se registre primero en /register.',
  'invite_member_by_email rejects an unknown email'
);

-- (c) owner invites a real user as staff
select lives_ok(
  format(
    $$select public.invite_member_by_email('%s'::uuid, 'invitee@test.com', 'staff'::public.member_role)$$,
    (select value from test_fixtures where key = 'restaurant_id')
  ),
  'invite_member_by_email succeeds for an existing user email'
);

select ok(
  exists(
    select 1 from public.restaurant_members
    where restaurant_id = (select value from test_fixtures where key = 'restaurant_id')
      and user_id = (select value from test_fixtures where key = 'invitee')
      and role = 'staff'
  ),
  'invite_member_by_email creates a staff membership row'
);

-- (d) inviting again upserts the role
select public.invite_member_by_email(
  (select value from test_fixtures where key = 'restaurant_id'),
  'invitee@test.com',
  'manager'::public.member_role
);

select is(
  (
    select role::text from public.restaurant_members
    where restaurant_id = (select value from test_fixtures where key = 'restaurant_id')
      and user_id = (select value from test_fixtures where key = 'invitee')
  ),
  'manager',
  'invite_member_by_email upserts role on second invite instead of duplicating'
);

-- ---------------------------------------------------------------
-- check_order_rate_limit: 5 allowed, 6th false within window
-- ---------------------------------------------------------------
select ok(
  public.check_order_rate_limit('test-ip-hash-1'),
  'check_order_rate_limit allows the first request'
);

select ok(
  public.check_order_rate_limit('test-ip-hash-1')
  and public.check_order_rate_limit('test-ip-hash-1')
  and public.check_order_rate_limit('test-ip-hash-1')
  and public.check_order_rate_limit('test-ip-hash-1'),
  'check_order_rate_limit allows requests 2-5 within the window'
);

select ok(
  not public.check_order_rate_limit('test-ip-hash-1'),
  'check_order_rate_limit rejects the 6th request within the window'
);

select * from finish();
rollback;
