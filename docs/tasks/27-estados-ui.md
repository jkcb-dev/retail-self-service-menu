# Tarea: Estados de carga/vacío/error más pulidos

## Objetivo
Hoy los estados de carga son texto plano ("Cargando...") y los estados vacíos son un párrafo simple. Esta tarea los reemplaza por componentes visuales consistentes en todo el dashboard y el portal público.

## Contexto obligatorio — dónde están los "Cargando..." exactos a reemplazar
Buscar literalmente el string `"Cargando..."` en el proyecto (`grep -rn "Cargando" app/`) antes de empezar, para tener la lista completa y no dejar ninguno. Al momento de escribir este spec existen al menos en:
- `app/(dashboard)/[restaurantSlug]/menu/page.tsx`
- `app/(dashboard)/[restaurantSlug]/menu/categories/page.tsx`
- `app/(dashboard)/[restaurantSlug]/menu/products/[id]/page.tsx`

## Alcance exacto

### 1. Skeletons
Crear `components/ui/skeleton.tsx` si no existe ya en el proyecto shadcn instalado (revisar `components/ui/` primero — shadcn tiene un componente `Skeleton` estándar, agregarlo vía `npx shadcn@latest add skeleton` si falta, siguiendo el mismo proceso ya usado para el resto de `components/ui/`). Reemplazar cada `"Cargando..."` por un skeleton que imite la forma real del contenido que va a cargar (ej. en la lista de productos, 3-4 rectángulos del tamaño aproximado de una `Card` de producto, no un skeleton genérico de una sola línea).

### 2. Estados vacíos con acción
Cada estado vacío debe incluir, cuando aplique, un botón que lleve directo a la acción de crear el primer elemento — varios ya casi lo hacen (ej. `menu/page.tsx` ya sugiere "Crea el primero para armar tu menú" en texto, pero no siempre con un botón/link directo al lado). Auditar cada estado vacío existente y asegurar consistencia: texto + botón de acción primaria, usando el componente `Card` o un contenedor centrado con ícono (usar `lucide-react`, ya es dependencia del proyecto vía shadcn).

### 3. Estados de error
Los errores de formulario (`<p className="text-sm text-destructive">{error}</p>`, patrón repetido en varios formularios) están bien como base — mantener ese patrón, no rediseñarlo, pero sí:
- Agregar un ícono de alerta (`AlertCircle` de `lucide-react`) junto al texto para que no dependa solo del color rojo (relevante también para accesibilidad, tarea #24 — coordinar si se hacen en paralelo, no dupliquen el trabajo).
- Si `mapSupabaseError` devuelve el mensaje genérico ("Ocurrió un error inesperado..."), considerar agregar un botón "Reintentar" cuando la acción es re-ejecutable sin pérdida de datos del formulario (ej. reintentar guardar un producto sin perder lo ya escrito).

## Fuera de alcance
- Animaciones de transición elaboradas — un fade-in simple del skeleton al contenido real es suficiente, no se busca una librería de animación nueva.
- Rediseño de la paleta de colores o tipografía — eso es la tarea #29, esta tarea es sobre estructura/patrones de estado, no sobre estética visual de marca.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. `grep -rn "Cargando\.\.\." app/` debe devolver cero resultados de texto plano sin componente visual (si se decide mantener el texto además del skeleton como accesible-por-lector-de-pantalla via `sr-only`, está bien, pero no como el único indicador visual).
3. Manual: recorrer cada página con throttling de red activado (DevTools → Network → Slow 3G) para ver los skeletons realmente, no solo un parpadeo de medio segundo.
