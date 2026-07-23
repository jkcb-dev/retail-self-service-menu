# Tarea: Página `/settings/members` — invitar y gestionar staff

## Objetivo
Hoy no existe ninguna forma de agregar un segundo usuario (manager o staff) a un restaurante — el `owner` que crea el restaurante es, para siempre, el único miembro. Esta tarea cierra ese hueco.

## Contexto obligatorio (leer antes de escribir código)
- `app/(dashboard)/[restaurantSlug]/layout.tsx` ya resuelve `{ restaurant, role }` y lo expone vía `useRestaurantMembership()` (`components/dashboard/RestaurantMembershipProvider.tsx`). Usar ese hook, no volver a consultar la membresía.
- RLS de `restaurant_members` (en `supabase/migrations/001_initial_schema.sql`) ya restringe INSERT/UPDATE/DELETE a usuarios con `role = 'owner'` en ese restaurante. Esta página debe ser accesible solo para el owner — si el `role` del contexto no es `'owner'`, redirigir a `/${restaurant.slug}/menu` (mismo patrón de redirect que usa `[restaurantSlug]/layout.tsx`).
- Patrón de mutaciones: Client Component + `createClient()` de `lib/supabase/client.ts` + `supabase.from(...)`/`supabase.rpc(...)` directo. No usar Server Actions (ver principio de arquitectura #9 del proyecto).
- Mapeo de errores: usar `mapSupabaseError` de `lib/utils/errors.ts`. Si agregas un código de error nuevo (ver abajo), añade su mensaje a `KNOWN_CODE_MESSAGES` en ese archivo, con su test correspondiente en `errors.test.ts` (TDD: test primero).
- Componentes UI: usar los primitivos ya instalados en `components/ui/` (Button, Input, Label, Select, Table, Badge, Dialog). **Este proyecto usa `@base-ui/react`, no Radix** — si vas a envolver un `<Link>` con `Button`, usa `render={<Link href="..." />}` y agrega `nativeButton={false}` (Base UI exige un `<button>` nativo salvo que se indique lo contrario). Si usas `Select` con un valor que se carga después del montaje (async), pasa `children` como función `(value) => label` a `SelectValue` — el binding automático de Base UI no resuelve el label si el `Select.Item` no estaba montado en el primer render.

## Diseño de la función: no hay sistema de invitación por correo todavía
No hay infraestructura de emails transaccionales en el proyecto. El flujo debe ser: el owner escribe el **correo de un usuario que YA tiene cuenta** (ya se registró vía `/register`), y el sistema lo agrega directo — no hay invitación pendiente ni token de invitación. Si el correo no corresponde a ningún usuario registrado, mostrar el error "No existe una cuenta con ese correo. Pídele que se registre primero en /register."

Esto requiere una función SQL nueva porque el cliente no tiene permiso de leer `auth.users` directamente.

### Nueva migración: `supabase/migrations/003_invite_members.sql`

```sql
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
  if not exists (
    select 1 from public.restaurant_members rm
    where rm.restaurant_id = p_restaurant_id
      and rm.user_id = auth.uid()
      and rm.role = 'owner'
  ) then
    raise exception 'Only the owner can invite members';
  end if;

  select id into v_user_id from auth.users where email = p_email;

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
```

**Escribir el test pgTAP correspondiente primero** en `supabase/tests/policies.sql` (agregar al `select plan(N)` existente, subir el número): casos a cubrir — (a) un no-owner que llama la función recibe excepción, (b) un owner invitando un email que no existe recibe la excepción con el mensaje esperado, (c) un owner invitando un email real crea/actualiza la fila en `restaurant_members` con el rol correcto, (d) invitar dos veces el mismo email actualiza el rol (upsert) en vez de duplicar fila — ya existe `unique (restaurant_id, user_id)` en el schema, apóyate en eso.

Correr `supabase test db` (requiere Docker corriendo — `docker info` para confirmar, si no: `open -a Docker` y esperar) antes de dar la tarea por completa.

## Alcance exacto

1. `supabase/migrations/003_invite_members.sql` — la función de arriba.
2. Test pgTAP en `supabase/tests/policies.sql` para la función (ver casos arriba).
3. `app/(dashboard)/[restaurantSlug]/settings/members/page.tsx`:
   - Redirect a `/${restaurant.slug}/menu` si `role !== 'owner'`.
   - Tabla (`components/ui/table`) listando miembros actuales: nombre (join a `profiles`), rol, botón "Cambiar rol" y "Quitar" (excepto para uno mismo — un owner no debe poder quitarse a sí mismo si es el único owner; validar `role !== 'owner' || count(owners) > 1` antes de permitir el update/delete — puede ser una validación de UI simple, la RLS ya impide que un no-owner lo haga, pero no impide que el único owner se remueva a sí mismo, así que esta validación de UX evita que un restaurante se quede sin owner).
   - Formulario/Dialog "Invitar miembro": input de email + Select de rol (`manager` | `staff`, nunca `owner` — solo se transfiere ownership manualmente vía SQL directo, fuera de alcance de esta UI) → llama `supabase.rpc('invite_member_by_email', {...})`.
4. Después de `supabase gen types`, actualizar `lib/types/database.ts` corriendo:
   ```bash
   npx supabase gen types typescript --project-id <project-ref> > lib/types/database.ts
   ```
   (usa las credenciales ya guardadas en `.env.local`, no las de un proyecto distinto).
5. Actualizar `docs/tasks/15-settings-page.md` si agregas un layout compartido `settings/layout.tsx` con navegación entre "Info" y "Miembros" — si lo haces, avisar en el PR, no está en el alcance mínimo de esta tarea pero es una mejora razonable de UX.

## Fuera de alcance (no hacer)
- Sistema de invitación por token/email real (SendGrid, Resend, etc.) — está fuera de alcance, se documenta como limitación conocida.
- Transferir ownership de un restaurante — no construir esa función.
- Cualquier cambio a las políticas RLS existentes de `restaurant_members` — ya son correctas, esta tarea solo añade una función `SECURITY DEFINER` que las respeta.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` — los tres limpios.
2. `supabase test db` — pasa, incluyendo los casos nuevos.
3. Manual en navegador: como owner, invitar un correo de una cuenta que no existe → ver el mensaje de error específico. Invitar un correo real → aparece en la tabla con el rol correcto. Iniciar sesión como ese nuevo miembro → confirmar que puede ver `/menu` pero NO `/settings/members` si su rol es `staff`.
