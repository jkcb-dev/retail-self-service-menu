-- Invite staff/manager by email of an already-registered user.
-- Client cannot read auth.users; this SECURITY DEFINER RPC looks up the user id.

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
