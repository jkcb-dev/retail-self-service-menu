# Tarea: Paginación en listas (productos, categorías, órdenes)

## Objetivo
Todas las consultas de lista actuales traen **todas** las filas sin límite (`.select('*')` sin `.range()` ni `.limit()`). Con volumen real esto degrada el rendimiento y eventualmente rompe la UI. Agregar paginación a las tres listas principales.

## Contexto obligatorio — dónde están las consultas exactas a modificar
- `app/(dashboard)/[restaurantSlug]/menu/page.tsx` — lista de `products`, ordenada por `sort_order`.
- `app/(dashboard)/[restaurantSlug]/menu/categories/page.tsx` — lista de `menu_categories`.
- `app/(dashboard)/[restaurantSlug]/orders/page.tsx` (vía `hooks/useOrders.ts`) — **cuidado especial aquí**: esta lista es realtime, no una carga estática. Paginar una lista que también recibe inserts en vivo requiere una decisión de diseño explícita (ver abajo), no es un simple `.range()`.
- `app/(public)/r/[slug]/page.tsx` — el menú público también trae todos los productos/categorías sin límite; en la práctica un menú de restaurante rara vez supera unos cientos de items, pero si se agrega paginación en el dashboard, ser consistente y considerar si el público también la necesita (probablemente no es urgente ahí, ya que es de solo lectura y cacheable, priorizar el dashboard primero).

## Alcance exacto

### Categorías y productos (dashboard) — paginación simple
Usar `.range(from, to)` de Supabase (`supabase.from('products').select('*', { count: 'exact' }).range(offset, offset + pageSize - 1)`). Tamaño de página sugerido: 25.
- Agregar controles de "Anterior"/"Siguiente" (o números de página) usando `components/ui/button`.
- Mostrar el total de resultados (`count: 'exact'` en la query lo devuelve).

### Órdenes en tiempo real — decisión de diseño explícita
**No paginar la ventana "activa" de pedidos no terminados** (`pending`, `confirmed`, `preparing`, `ready`) — en un restaurante funcionando normalmente esta cola debería ser naturalmente pequeña (si tiene cientos de pedidos activos simultáneos, paginar la cola de cocina sería contraproducente para el staff, que necesita ver todo lo pendiente). En su lugar:
- Modificar `hooks/useOrders.ts` (o crear una variante) para que la carga inicial (`loadInitial`) filtre explícitamente `status.neq.delivered,status.neq.cancelled` — hoy trae todo sin filtro de estado, lo cual significa que después de meses de operación esa query inicial sí se vuelve gigante innecesariamente, aunque la cola "activa" real sea pequeña.
- Los pedidos ya `delivered`/`cancelled` (historial) van en una **página separada** (`app/(dashboard)/[restaurantSlug]/orders/history/page.tsx` o similar, fuera del hook realtime), esa sí paginada de forma estándar con `.range()`, sin suscripción realtime (no tiene sentido, son pedidos ya cerrados).
- Este cambio en `useOrders.ts` requiere actualizar su test (`hooks/useOrders.test.tsx`) para reflejar el nuevo filtro en la query inicial — TDD: ajustar el test primero, confirmar que falla, luego el código.

## Fuera de alcance
- Scroll infinito (preferir paginación numerada explícita, más simple de implementar y de testear).
- Cachear resultados de páginas ya visitadas (React Query u otra librería de data-fetching) — no se ha introducido esa dependencia en el proyecto, no la agregues solo para esto a menos que se decida adoptarla como estándar en otra tarea.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Test actualizado en `hooks/useOrders.test.tsx` confirmando el filtro de estado en la carga inicial.
3. Manual: con más de 25 productos de prueba en un restaurante, confirmar que la paginación del menú funciona (navegar entre páginas, el conteo total es correcto). Confirmar que el dashboard de cocina sigue recibiendo pedidos nuevos en tiempo real sin romperse con el cambio de filtro.
