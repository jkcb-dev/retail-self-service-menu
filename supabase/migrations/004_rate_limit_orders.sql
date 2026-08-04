-- Rate limiting for anonymous public orders (used by create-order Edge Function).

create table if not exists public.order_rate_limits (
  ip_hash text primary key,
  window_start timestamptz not null default now(),
  request_count int not null default 1
);

alter table public.order_rate_limits enable row level security;
-- No policies for anon/authenticated — only security definer / service role access.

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

-- Manual maintenance: delete from public.order_rate_limits where window_start < now() - interval '1 day';
comment on table public.order_rate_limits is
  'IP hash rate limits for public orders. Purge rows older than 1 day periodically (manual or cron).';
