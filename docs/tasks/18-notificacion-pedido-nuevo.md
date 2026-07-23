# Tarea: Notificación de pedido nuevo en cocina

## Objetivo
Hoy, si el staff de cocina no está mirando físicamente la pestaña de `/[restaurantSlug]/orders`, no se entera de que llegó un pedido nuevo — no hay sonido, ni notificación visual fuera del cambio silencioso de la lista.

## Contexto obligatorio
- `hooks/useOrders.ts` ya recibe el evento `INSERT` de `orders` vía Realtime y lo agrega al estado (`setOrders((prev) => [...prev, ...])`). Este es el punto exacto donde debe dispararse la notificación — no dupliques la suscripción realtime, engánchate al mismo evento.
- **Cuidado con la condición de carrera de auth/Realtime ya resuelta**: `useOrders.ts` llama `supabase.realtime.setAuth(token)` (con el `access_token` de `getSession()`) **antes** de `.subscribe()` — si tocas este hook, no elimines esa llamada ni cambies el orden; sin ella, el canal se conecta como rol `anon` y la suscripción de `orders` filtrada por `restaurant_id` no recibe nada (RLS de Realtime bloquea silenciosamente).
- El componente que consume el hook es `app/(dashboard)/[restaurantSlug]/orders/page.tsx`. El sonido/notificación debe vivir ahí o en un hook nuevo (`hooks/useNewOrderAlert.ts`) que envuelva `useOrders`, no dentro de `useOrders.ts` mismo — mantener `useOrders` con una sola responsabilidad (principio de arquitectura #6 del proyecto: hooks con una responsabilidad clara).

## Alcance exacto

1. **Alerta sonora**: un archivo de audio corto (beep/campanita, buscar uno libre de derechos o generarlo) en `public/sounds/new-order.mp3`. Reproducir con un `<audio>` ref o `new Audio(...).play()` client-side cuando el hook detecta un nuevo `INSERT` — no cuando carga la lista inicial (diferenciar "carga inicial" de "evento realtime nuevo", ya que `useOrders` hoy mete ambos en el mismo estado; puedes comparar el conteo antes/después dentro de un `useEffect` que observe la longitud del array, o exponer un callback `onNewOrder` desde el hook).
2. **Permiso de audio del navegador**: los navegadores bloquean `audio.play()` sin interacción previa del usuario. Agregar un botón visible "Activar notificaciones de sonido" en `orders/page.tsx` que, al hacer click, reproduce un sonido silencioso una vez para "desbloquear" el audio (patrón estándar), y guarda el estado en `localStorage` (`menu-platform:sound-enabled`) para no pedirlo cada vez.
3. **Alerta visual**: usar `sonner` (ya instalado, `components/ui/sonner.tsx`, ya montado en `app/layout.tsx`) para mostrar un toast "Nuevo pedido de {customer_name}" cuando llega el evento — esto no depende de permisos del navegador y sirve como respaldo si el sonido está desactivado.
4. **Título de la pestaña**: cambiar `document.title` a algo como "🔔 Nuevo pedido — Menu Platform" cuando llega un pedido y el usuario no tiene la pestaña enfocada (`document.hidden`), y restaurarlo al volver a enfocar (`visibilitychange` listener).

## Fuera de alcance
- Notificaciones push del navegador (`Notification` API) — requiere permisos adicionales y service worker, es una mejora futura, no la implementes aquí a menos que sea trivial de agregar sin over-engineering; si decides incluirla, que sea aditiva y no bloqueante si el usuario la rechaza.
- Notificaciones por email/SMS al staff — fuera de alcance total de esta tarea.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Escribir un test en `hooks/useOrders.test.tsx` (o el hook nuevo si lo creaste) confirmando que el callback/estado de "nuevo pedido" se dispara en el evento `INSERT` simulado pero NO en la carga inicial — sigue el patrón de mocking ya usado en ese archivo (mock de `channel`/`on`/`subscribe`).
3. Manual: dos pestañas, una como cliente colocando un pedido, otra como staff en `/orders` con el sonido activado → confirmar que suena, aparece el toast, y el título de la pestaña cambia si no está enfocada.
