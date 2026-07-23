# Tarea: Modernizar el diseño / UI template

## Objetivo
El MVP se construyó priorizando que la arquitectura y la lógica funcionaran correctamente, no la estética — usa los estilos por defecto de shadcn/ui (estilo `base-nova`, ver `components.json`) sin personalización de marca. Esta es la tarea de darle una identidad visual moderna y coherente, y de cerrar dos huecos concretos de estructura que quedaron pendientes del spec original.

## Contexto obligatorio — leer antes de tocar nada
- **Principio de arquitectura del proyecto (no violarlo)**: `components/ui/` es agnóstico de dominio (primitivos shadcn/base-ui), `components/public/` y `components/dashboard/` componen esos primitivos con conocimiento de dominio, nunca al revés. Un rediseño no es excusa para mezclar esa separación.
- **Base UI, no Radix**: cualquier componente nuevo que envuelva un `<Link>` con `Button` necesita `render={<Link href="..." />}` + `nativeButton={false}` (Base UI exige `<button>` nativo salvo que se indique lo contrario — bug real ya encontrado y corregido durante el desarrollo, no reintroducirlo). Cualquier `Select` cuyo valor se cargue después del montaje (async) necesita `children` como función `(value) => label` en `SelectValue` — el binding automático no resuelve el label si el `Select.Item` no estaba montado en el primer render (otro bug real ya corregido).
- **`next-themes` ya está instalado** (`package.json`, dependencia agregada automáticamente por `npx shadcn@latest init`) **pero no está en uso** — no hay `ThemeProvider` montado en `app/layout.tsx`, y `components/ui/sonner.tsx` ya intenta usar `useTheme()` de `next-themes` (por eso viene con esa dependencia), lo cual hoy silenciosamente solo usa el valor por defecto `"system"` sin que el usuario pueda cambiarlo. Si esta tarea agrega dark mode, este es el punto de partida — envolver `app/layout.tsx` con `<ThemeProvider attribute="class" defaultTheme="system" enableSystem>`.
- **Hueco real del spec original**: la estructura de carpetas original definía `app/(dashboard)/layout.tsx` como "Sidebar + navbar" — hoy (`app/(dashboard)/layout.tsx`) solo existe un header simple con el nombre y un botón de cerrar sesión, sin sidebar de navegación real. Esta tarea debe construir el sidebar que el spec original pedía.

## Alcance exacto

### 1. Sistema de diseño (definir antes de tocar componentes)
- Elegir una paleta de color de marca (no el gris/negro default de shadcn) y definirla en `app/globals.css` vía las variables CSS que ya usa el proyecto (`--primary`, `--secondary`, `--muted`, `--destructive`, etc. — Tailwind v4 + shadcn ya las define ahí, no crear un sistema paralelo).
- Tipografía: definir una fuente de marca (Google Fonts vía `next/font`, patrón ya usado en `app/layout.tsx` con Geist) si se decide alejarse de Geist; si Geist se mantiene, al menos definir una jerarquía tipográfica consistente (tamaños de h1/h2/h3, peso) en vez de clases ad-hoc repetidas en cada página.
- Confirmar que la paleta nueva cumple contraste WCAG AA — coordinar con la tarea #24 (accesibilidad) si se hace en paralelo, para no introducir regresiones de contraste que esa tarea tenga que revertir.

### 2. Sidebar real del dashboard
`app/(dashboard)/layout.tsx`: reemplazar el header simple por un layout de sidebar + contenido, siguiendo lo que el spec original pedía. Debe incluir:
- Logo/nombre del restaurante actual (cuando se está dentro de `[restaurantSlug]/*`) o "Mis restaurantes" (cuando se está en `/dashboard`).
- Links de navegación condicionados por rol (usar `useRestaurantMembership()` para `role` cuando aplique — recordar que este hook solo existe dentro del árbol de `[restaurantSlug]/layout.tsx`, `/dashboard` en sí no tiene esa membresía resuelta): Menú, Órdenes, Configuración (si la tarea #15/#16 ya existen, enlazarlas; si no, dejar el link preparado apuntando a la ruta aunque la página aún no exista, y marcarlo en el PR).
- Responsive: colapsar a un menú hamburguesa en móvil (el dashboard es de uso secundario en móvil pero no debe romperse ahí).
- Botón de cerrar sesión (ya existe como `components/dashboard/SignOutButton.tsx` — reutilizarlo, no reescribirlo).

### 3. Dark mode
- Montar `ThemeProvider` de `next-themes` en `app/layout.tsx` (ver nota de contexto arriba).
- Agregar un toggle de tema (sol/luna, `lucide-react` ya disponible) visible en el sidebar del dashboard y en el header del portal público.
- Confirmar que **todas** las páginas se ven correctamente en ambos modos — el riesgo real son colores hardcodeados (`text-black`, `bg-white`) en vez de las clases semánticas de shadcn (`text-foreground`, `bg-background`) — auditar el código existente por ese patrón (`grep -rn "text-black\|bg-white" app/ components/`) y corregirlo si aparece.

### 4. Portal público (`/r/[slug]`) — la cara del producto de cara al cliente final
- Header de restaurante más visual: usar `cover_url`/`logo_url` (placeholders si la tarea #20 de Storage aún no existe) con un hero simple, no solo texto plano como hoy.
- Tarjetas de producto (`ProductCard` si ya existe el componente de la Fase 2, revisar antes de reescribir) con mejor jerarquía visual: imagen, nombre, precio destacado, descripción secundaria.
- Esta página es la más visitada por volumen (cada cliente final, no solo el staff) — es donde más vale la pena invertir tiempo de diseño de esta tarea si hay que priorizar.

## Fuera de alcance
- Sistema de theming por restaurante (que cada restaurante elija sus propios colores de marca) — interesante pero no está en el spec original, no lo agregues sin que se pida explícitamente aparte.
- Rediseño de la lógica/estructura de las páginas (qué campos tiene un formulario, qué datos se muestran) — esta tarea es visual/estructural de navegación, no debe cambiar comportamiento funcional ya validado. Si al rediseñar notas que falta un campo o una acción, anótalo como hallazgo en el PR, no lo agregues sin coordinar.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Todas las páginas existentes revisadas visualmente en light y dark mode, en desktop y en el viewport móvil mínimo (375px) — screenshot de cada una en el PR.
3. El sidebar del dashboard funciona y respeta las mismas reglas de acceso que ya existen (un `staff` no debe ver un link a `/settings/members` aunque el link exista visualmente en el sidebar para un `owner` — condicionar por `role`, no solo confiar en que RLS bloqueará el clic).
4. Repetir la auditoría rápida de accesibilidad de contraste sobre la paleta nueva (no hace falta correr la tarea #24 completa, pero sí una verificación básica de que no se introdujeron combinaciones de texto/fondo ilegibles).
