# Tarea: Mitigación de abuso real en el pedido público

## Objetivo
El RPC `create_order_with_items` (en `supabase/migrations/002_orders_flow.sql`) es llamable por cualquiera sin autenticación (`grant execute ... to anon`). Hoy la única mitigación es un botón deshabilitado del lado del cliente mientras se envía — trivial de saltarse llamando el RPC directo. Esta tarea añade una capa real, sin sobre-construir.

## Contexto obligatorio
- **No** se está pidiendo aquí un WAF ni un sistema de CAPTCHA completo — eso quedó explícitamente fuera de alcance en el plan original ("sería sobre-ingeniería para un MVP"). Esta tarea es el punto medio: rate-limiting real pero simple.
- El RPC ya es `SECURITY DEFINER` y valida disponibilidad/precio server-side — esa parte está bien, no la toques.
- `lib/utils/errors.ts` (`mapSupabaseError`) es donde se mapean los códigos de error a mensajes — si agregas un nuevo código de error (rate limit excedido), añádelo ahí con su test en `errors.test.ts` primero (TDD).

## Diseño de la solución

### Rate limiting por IP a nivel de base de datos (sin Edge Function, más simple de operar)
Agregar una tabla de control y una verificación dentro del propio RPC:

```sql
-- 004_rate_limit_orders.sql
create table public.order_rate_limits (
  ip_hash text primary key,
  window_start timestamptz not null default now(),
  request_count int not null default 1
);

-- función que el RPC llama internamente antes de crear la orden
create or replace function public.check_order_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.order_rate_limits;
  v_max_requests int := 5;       -- ajustable
  v_window_seconds int := 60;    -- ajustable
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
```

**El problema real a resolver**: Postgres/PostgREST no exponen la IP del cliente directamente a una función SQL llamada vía RPC. Dos caminos, elegir el más simple que funcione con Supabase Cloud (no self-hosted):

1. **Recomendado**: usar una Supabase Edge Function como intermediario (`supabase/functions/create-order/index.ts`) que sí recibe la IP real (`req.headers.get('x-forwarded-for')`), hashea la IP (no guardarla en texto plano — usar SHA-256, ver "Restricciones" abajo), llama `check_order_rate_limit`, y si pasa, llama `create_order_with_items` vía el cliente de Supabase con la `service_role` key (la Edge Function corre server-side, es seguro ahí). El cliente Next.js deja de llamar `supabase.rpc('create_order_with_items', ...)` directo y en su lugar hace `fetch` a la Edge Function.
2. Si Edge Functions no son viables en este momento (evaluar costo/complejidad de despliegue), como mínimo implementar un **rate-limit del lado del cliente más robusto que un simple "deshabilitar botón"**: un token aleatorio guardado en `localStorage` por sesión de carrito que se pasa como parámetro extra al RPC, y la función SQL limita por ese token en vez de por IP. Esto es más débil (se resetea si el usuario borra localStorage) pero no requiere Edge Functions. **Documentar explícitamente en el PR cuál de las dos opciones se implementó y por qué**, ya que no es lo mismo en robustez.

## Alcance exacto
1. Elegir opción 1 o 2 de arriba (opción 1 es la robusta, preferirla si el tiempo lo permite).
2. Migración SQL con la tabla + función de rate limit.
3. Índice/limpieza: agregar una forma de purgar filas viejas de `order_rate_limits` (un `delete where window_start < now() - interval '1 day'` corrido periódicamente, o un `cron` de Supabase si está disponible en el plan — si no, dejar documentado como tarea de mantenimiento manual).
4. Mapear el nuevo error ("Too many requests" / código custom) en `lib/utils/errors.ts` a un mensaje como "Estás enviando pedidos muy rápido. Espera un momento e intenta de nuevo."
5. Actualizar `app/(public)/r/[slug]/order/page.tsx` para manejar este nuevo caso de error mostrando el mensaje amigable, no un error genérico.

## Fuera de alcance
- CAPTCHA (reCAPTCHA, hCaptcha, Turnstile) — explícitamente diferido.
- Bloqueo geográfico o por reputación de IP — fuera de alcance.
- Rate limiting sobre otros endpoints (login, registro) — esta tarea es específicamente sobre `create_order_with_items`.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Test pgTAP nuevo en `supabase/tests/policies.sql`: llamar `check_order_rate_limit` 6 veces seguidas con el mismo `ip_hash` dentro de la ventana → la sexta debe devolver `false`. Esperar (o simular) que pase la ventana → debe volver a `true`.
3. Manual: enviar 6 pedidos seguidos desde el mismo navegador en menos de un minuto → el sexto debe mostrar el mensaje de rate-limit, no un error genérico ni un pedido exitoso.
