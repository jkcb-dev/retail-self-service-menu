# Tarea: Tests de componentes/páginas React

## Objetivo
Hoy la cobertura de tests automatizados cubre `lib/utils/*`, los hooks (`useCart`, `useOrders`), y las políticas/RPCs SQL vía pgTAP — pero **cero** de los componentes y páginas React en sí (formularios, dashboard, páginas del portal público). Esta tarea cierra ese hueco con un alcance acotado, no exhaustivo.

## Contexto obligatorio
- Stack de testing ya configurado: Vitest + React Testing Library + `@testing-library/jest-dom`, ver `vitest.config.ts` y `vitest.setup.ts`. **Recordar el flag `NODE_OPTIONS=--no-experimental-webstorage`** ya incluido en el script `test` de `package.json` — no lo quites, resuelve un conflicto real con Node 25 (ver commit `e633a25` en el historial de git para contexto del bug si hace falta).
- Los componentes usan `@base-ui/react` (no Radix) — al testear un `Dialog`/`Select`, el DOM renderizado usa portales (`SelectPrimitive.Portal`, `DialogPrimitive.Portal`); RTL con `screen` debería encontrarlos igual ya que se montan en `document.body`, pero si un test no encuentra un elemento esperado, confirmar primero si está dentro de un portal antes de asumir que el componente está roto.
- Mockear Supabase: seguir el patrón ya usado en `hooks/useOrders.test.tsx` (`vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({...}) }))`) — no inventar un patrón de mock distinto.

## Alcance exacto (priorizado, no todo es igual de urgente)

### Prioridad alta — formularios con lógica no trivial
1. `components/dashboard/CreateRestaurantForm.tsx`: test que confirme que el slug se autogenera al escribir el nombre (`slugify`) y que un `onValueChange` de país actualiza el estado correctamente (usando el `children` render-prop fix ya aplicado a `SelectValue` — confirmar que el test lo ejercita, ya que fue un bug real encontrado antes).
2. `app/(dashboard)/[restaurantSlug]/menu/products/[id]/page.tsx`: test del sentinel `id === 'new'` — confirmar que renderiza formulario vacío en modo creación y pre-llena los campos en modo edición (mockear `supabase.from('products').select().eq().maybeSingle()` con datos de un producto de prueba).
3. `hooks/useCart.ts` y `hooks/useOrders.ts` ya tienen tests — **no volver a escribirlos**, pero sí revisar que sigan pasando después de cualquier cambio de otras tareas de este TODO que toquen esos hooks (#18, #26).

### Prioridad media — flujo público crítico
4. `app/(public)/r/[slug]/order/page.tsx`: test del flujo de envío — mockear `supabase.rpc('create_order_with_items', ...)` exitoso y confirmar que el carrito se limpia (`clear()` de `useCart`) y se muestra la confirmación; mockear un error (producto no disponible) y confirmar que se muestra vía `mapSupabaseError`.

### Explícitamente no cubierto en esta tarea (para no inflar el alcance)
- Páginas puramente de fetch-y-renderizar sin lógica de estado propia (ej. la lista de categorías/productos en modo lectura) — su corrección ya se valida con los tests de RLS/pgTAP (los datos que devuelven están garantizados por la base de datos) y con QA manual. Forzar tests ahí sería sobre-ingeniería de bajo retorno (mismo criterio que ya se documentó en el plan original del proyecto para no aplicar TDD a Server Components de solo lectura).

## Fuera de alcance
- E2E con Playwright/Cypress — es una herramienta distinta, no instalada en el proyecto. Si se decide agregar, debe ser una tarea propia con su propio spec (instalación, configuración de CI, etc.), no mezclarla aquí.
- Tests de regresión visual (screenshots pixel-a-pixel) — no forma parte del stack actual.

## Verificación
1. `npx tsc --noEmit`, `npm test` (con los tests nuevos incluidos), `npm run build` limpios.
2. Confirmar que los tests nuevos realmente fallan si se rompe la lógica que dicen probar (ej. comentar temporalmente la línea de `slugify` en `CreateRestaurantForm.tsx` y confirmar que su test correspondiente falla) — evita tests que "pasan siempre" sin verificar nada real.
