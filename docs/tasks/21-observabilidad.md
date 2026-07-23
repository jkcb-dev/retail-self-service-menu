# Tarea: Observabilidad — monitoreo de errores y logging

## Objetivo
Hoy, si `create_order_with_items` empieza a fallar en producción, o si una página crashea para un cliente, nadie se entera hasta que alguien se queje manualmente. Esta tarea agrega el mínimo de observabilidad para detectar eso.

## Contexto obligatorio
- No hay ningún error boundary custom ni servicio de monitoreo configurado hoy — es una integración desde cero.
- `lib/utils/errors.ts` (`mapSupabaseError`) es el punto central por donde pasan los errores de Supabase ya mapeados a mensajes de usuario — es el lugar natural para además **reportar** el error crudo al servicio de monitoreo antes de devolver el mensaje amigable, sin cambiar su firma pública (sigue devolviendo solo el string para la UI).

## Alcance exacto

### 1. Sentry (o alternativa equivalente — Highlight.io, LogRocket; elegir Sentry si no hay razón para otra cosa, es el estándar de facto para Next.js)
```bash
npx @sentry/wizard@latest -i nextjs
```
Esto genera `sentry.client.config.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, y ajusta `next.config.ts`. Revisar que no rompa el build (`npm run build`) después de instalarlo — el wizard a veces agrega configuración incompatible con Turbopack (este proyecto usa `--turbopack`, confirmar en `package.json`).

### 2. Captura de errores en el punto central de mapeo
En `lib/utils/errors.ts`, dentro de `mapSupabaseError`, antes de cada `return`, reportar el error crudo:
```ts
import * as Sentry from "@sentry/nextjs";
// dentro de mapSupabaseError, antes de cada return de mensaje mapeado o genérico:
Sentry.captureException(new Error(`Supabase error: ${error.code} — ${error.message}`));
```
**No** reportar en el caso de éxito ni duplicar el reporte si el error ya se muestra correctamente al usuario y es un error de validación esperado (ej. slug duplicado) — usar buen criterio: errores de *negocio* esperados (slug duplicado, producto no disponible) son ruido si se mandan todos a Sentry con severidad de error; considerar `Sentry.captureMessage(..., 'info')` para esos casos y `captureException` solo para códigos no reconocidos (el fallback genérico).

### 3. Error boundary de Next.js
Crear `app/error.tsx` (Client Component, boundary global de errores no capturados) y `app/(dashboard)/error.tsx` (boundary específico del dashboard, para no tirar abajo toda la app si algo falla ahí) siguiendo la convención de Next.js App Router. Cada uno debe reportar a Sentry y mostrar un mensaje de error amigable con un botón "Reintentar" (`reset()` que recibe el boundary).

### 4. Alertas mínimas
En el dashboard de Sentry (fuera del código): configurar una alerta por email/Slack cuando la tasa de errores supere un umbral razonable (ej. >10 errores en 5 minutos) — documentar en el PR qué se configuró, ya que es config externa no versionable en el repo.

## Fuera de alcance
- Logging estructurado server-side completo (Datadog, LogTail, etc.) — Sentry cubre el mínimo viable de "enterarse cuando algo se rompe"; un pipeline de logs más completo es una iteración futura.
- Dashboards custom de métricas de negocio (cuántos pedidos por hora, etc.) — eso es analítica de producto, no observabilidad de errores, fuera de alcance de esta tarea.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios (confirmar específicamente que Sentry no rompe el build con Turbopack).
2. Provocar un error real (ej. desconectar `.env.local` momentáneamente o forzar un error en un componente de prueba) y confirmar que aparece en el dashboard de Sentry.
3. Confirmar que `app/error.tsx` se muestra en vez de la pantalla de error genérica de Next.js cuando algo falla en una página.
