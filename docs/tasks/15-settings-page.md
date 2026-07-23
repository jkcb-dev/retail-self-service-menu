# Tarea: Página `/settings` — editar info del restaurante

## Objetivo
Permitir al owner editar los datos del restaurante después de crearlo (hoy solo se pueden fijar al momento de creación vía `create_restaurant_with_owner`), y desactivarlo (`is_active = false`) sin borrarlo.

## Contexto obligatorio
- RLS ya permite `update` en `restaurants` a quien pase `is_manager(id)` (ver `restaurants_update` en `001_initial_schema.sql`) — es decir, `owner` **o** `manager` pueden editar. Solo restringe a `owner` la sección de members (tarea #16), no esta página. Confirmar esto contra el archivo de migración antes de asumir lo contrario.
- El campo `slug` tiene `unique` + `check (slug ~ '^[a-z0-9-]+$')`. Si permites editar el slug, reutiliza `slugify()` de `lib/utils/slug.ts` y el manejo de error `23505` ya mapeado en `lib/utils/errors.ts` ("Ese slug ya está en uso..."). Si decides NO permitir editar el slug (recomendado, ver abajo), ignora este punto.
- Usa `useRestaurantMembership()` de `components/dashboard/RestaurantMembershipProvider.tsx` para obtener `restaurant` y `role` — no vuelvas a consultar la membresía.
- Patrón: Client Component + `createClient()` + `supabase.from('restaurants').update(...)`, igual que `CreateRestaurantForm.tsx` y las páginas de `menu/`.
- Componentes Base UI: mismo aviso que en la tarea #16 — `render` en vez de `asChild`, `nativeButton={false}` para Botones que envuelven `<Link>`, `children` función en `SelectValue` si el valor se carga async.

## Decisión ya tomada: el slug NO es editable en esta tarea
Cambiar el slug rompe cualquier código QR o link ya impreso/compartido de `/r/{slug}`. Mostrar el slug como texto de solo lectura con una nota ("no se puede cambiar la URL pública una vez creada"). Si en el futuro se necesita, es una tarea aparte con su propio análisis de impacto — no la resuelvas aquí.

## Alcance exacto

1. `app/(dashboard)/[restaurantSlug]/settings/page.tsx`:
   - Formulario con: `name`, `description`, `logo_url`, `cover_url` (como inputs de texto plano por ahora — la subida real de imágenes es la tarea #20, no la adelantes aquí), `timezone` (input de texto o un `Select` con una lista corta de timezones comunes, tu criterio), `country`/`currency` de solo lectura (cambiarlos tiene implicaciones fiscales/de negocio fuera de alcance).
   - Slug mostrado como texto no editable (ver arriba).
   - Switch/Checkbox "Restaurante activo" ligado a `is_active` — al desactivar, el restaurante deja de ser visible en `/r/{slug}` para clientes anónimos (esto ya lo garantiza la RLS existente de `restaurants_select`, no hay que tocar nada de RLS).
   - Al guardar: `supabase.from('restaurants').update({...}).eq('id', restaurant.id)`, con `mapSupabaseError` en el catch.
2. Navegación: agregar un link "Configuración" visible para `owner`/`manager` en algún punto del layout del restaurante — coordinar con la tarea #29 (diseño) si esa tarea ya agregó un sidebar; si no existe todavía, un simple `<Link>` junto a "Gestionar categorías" en `menu/page.tsx` o en el header es suficiente por ahora.

## Fuera de alcance
- Editar `slug`, `country`, `currency`.
- Subida de imágenes real (tarea #20) — aquí solo van los inputs de texto para `logo_url`/`cover_url`, tal como ya existen conceptualmente en el schema.
- Eliminar el restaurante (no existe política DELETE en `restaurants`, por diseño — no la agregues).

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Manual: como `owner`, editar `name`/`description` → confirmar el cambio persiste y se refleja en `/[slug]/menu` (que ya muestra `restaurant.name`). Desactivar el restaurante → visitar `/r/{slug}` sin sesión → debe dar 404/no encontrado (RLS ya lo bloquea, solo estás confirmando que no se rompió nada).
3. Como `staff` (si tienes uno de la tarea #16 ya probado), confirmar que **no** puede ver o guardar cambios en esta página (debe fallar el `update` por RLS, o mejor, ocultar el link de navegación para `staff` desde el principio).
