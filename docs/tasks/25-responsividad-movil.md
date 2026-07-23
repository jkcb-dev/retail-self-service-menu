# Tarea: Pase de responsividad móvil (portal público)

## Objetivo
El caso de uso real del portal público (`/r/[slug]` y `/r/[slug]/order`) es un cliente escaneando un código QR desde su celular en una mesa. Estas páginas no han sido probadas explícitamente en viewport móvil — el dashboard (uso de staff, típicamente en tablet/laptop) es secundario en esta tarea.

## Contexto obligatorio
- Archivos en alcance: `app/(public)/r/[slug]/page.tsx`, `app/(public)/r/[slug]/order/page.tsx`, y los componentes que usan (`components/public/*` si ya existen tras la Fase 2, revisar qué se llama exactamente ahí antes de asumir nombres).
- El proyecto usa Tailwind CSS v4 (ver `app/globals.css` y `postcss.config.mjs`) — usar los breakpoints estándar de Tailwind (`sm:`, `md:`, `lg:`) para los ajustes, no CSS custom fuera de ese sistema.
- `hooks/useCart.ts` ya persiste el carrito en `localStorage` — no debería necesitar cambios para esta tarea, es puramente de presentación/layout.

## Alcance exacto
1. Auditar `/r/[slug]` en viewport de 375px de ancho (iPhone SE, el más angosto común) y 390-430px (iPhones modernos): verificar que las tarjetas de producto no se corten, el texto sea legible sin zoom, los botones de "agregar al carrito" tengan un área táctil de al menos 44x44px (estándar de accesibilidad táctil).
2. `/r/[slug]/order`: el carrito/resumen debe ser usable con una sola mano — considerar un diseño de "drawer" fijo abajo en vez de columna lateral en móvil (`CartDrawer`, si ya existe el componente, revisar su implementación actual antes de rediseñar desde cero).
3. Formulario de datos del cliente (nombre, mesa, nota): inputs con tamaño de fuente ≥16px (si es menor, iOS Safari hace zoom automático al enfocar el input — comportamiento indeseado, común de olvidar).
4. Probar con el teclado virtual abierto (simular en devtools o físicamente) que el botón de "Enviar pedido" siga siendo alcanzable y no quede tapado.
5. Confirmar que las imágenes de producto (si ya existen desde la tarea #20, o placeholders si no) no distorsionan el layout en pantallas angostas — usar `aspect-ratio` fijo + `object-cover`, no depender del tamaño natural de la imagen.

## Fuera de alcance
- Rediseño visual completo (paleta de colores, tipografía) — eso es la tarea #29. Esta tarea es específicamente sobre que el layout **funcione** en móvil, no sobre que se vea "moderno" (aunque ambas tareas tocan los mismos archivos — si se hacen en paralelo, coordinar para no pisarse; si #29 ya se hizo, esta tarea se reduce a QA + ajustes puntuales sobre ese nuevo diseño).
- El dashboard interno (`/dashboard`, `/[slug]/menu`, `/[slug]/orders`) — prioridad secundaria, no forma parte del alcance mínimo de esta tarea a menos que sobre tiempo.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios (cambios de esta tarea son mayormente CSS/clases de Tailwind, no deberían afectar tests, pero confirmar que ningún test de snapshot/RTL se rompió).
2. Usar el Browser en modo responsive (viewport 375x812 y 390x844 como mínimo) para verificar visualmente cada punto del alcance arriba, tomando screenshot de antes/después.
3. Recorrer el flujo completo en viewport móvil: ver menú → agregar 2-3 productos → ir a `/order` → llenar formulario → enviar → confirmar que la confirmación se ve bien también en móvil.
