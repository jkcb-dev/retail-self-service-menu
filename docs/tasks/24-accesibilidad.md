# Tarea: Auditoría de accesibilidad (WCAG 2.1 AA)

## Objetivo
Ninguna página del proyecto ha sido auditada por accesibilidad. Esta tarea corre una auditoría real y corrige lo encontrado — no es solo "revisar", es dejar el resultado corregido.

## Contexto obligatorio
- Este proyecto tiene instalado el skill `accessibility-review` (`~/.claude/skills/` o equivalente en el entorno de quien ejecute esta tarea) — **usarlo** para la auditoría en vez de improvisar una lista de chequeo propia, ya está diseñado para esto.
- Componentes base (`components/ui/*`) vienen de shadcn/ui sobre `@base-ui/react`, que ya tiene buen soporte de accesibilidad por defecto (roles ARIA, manejo de foco en `Dialog`/`Select` ya vienen resueltos por la librería) — el riesgo real está en el código específico de la app (`components/dashboard/`, `components/public/`, las páginas), no en los primitivos.
- Páginas a cubrir: todas las de `app/(auth)/`, `app/(dashboard)/`, `app/(public)/`.

## Alcance exacto
1. Correr la auditoría (vía el skill instalado) sobre cada página listada arriba.
2. **Contraste de color**: revisar especialmente si la tarea #29 (diseño moderno) ya se ejecutó — un rediseño de paleta de colores es exactamente donde se suelen introducir problemas de contraste nuevos. Si #29 se hizo antes que esta tarea, auditar la paleta resultante, no la original.
3. **Navegación por teclado**: confirmar que todos los flujos interactivos (login, registro, crear restaurante, agregar producto al carrito, enviar pedido, cambiar estado de una orden) se pueden completar sin mouse — `Tab`, `Enter`, `Escape` para cerrar diálogos.
4. **Labels y ARIA**: todo `<Input>`/`<Select>`/`<Textarea>` debe tener un `<Label htmlFor>` asociado correctamente (patrón ya usado consistentemente en el código existente — confirmar que se mantuvo, no asumir).
5. **Tamaño de área táctil**: botones de acción en listas (Editar, Eliminar, Desactivar) — mínimo 44x44px, relevante también para la tarea #25 (móvil), coordinar si se hacen en paralelo.
6. **Textos alternativos**: cualquier imagen (logos, fotos de producto, una vez exista la tarea #20) debe tener `alt` descriptivo, no vacío ni genérico ("imagen").
7. **Mensajes de error de formulario**: confirmar que se anuncian a lectores de pantalla (usar `aria-live="polite"` en los `<p className="text-destructive">` de error que ya existen en varios formularios, o el patrón equivalente que determine el skill de accesibilidad).

## Fuera de alcance
- Soporte de lector de pantalla probado con software real (VoiceOver/NVDA) de punta a punta — la auditoría automatizada + revisión de código es el mínimo exigido aquí; una prueba manual completa con lector de pantalla es una mejora adicional, no bloqueante para esta tarea.
- Modo de alto contraste custom — WCAG AA de contraste estándar es el objetivo, no un modo adicional.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Reporte de la auditoría (generado por el skill) adjunto o resumido en el PR, con cada hallazgo marcado como corregido o justificado por qué no aplica.
3. Prueba manual de navegación 100% por teclado en al menos estos tres flujos: login → dashboard, crear categoría (abrir/cerrar el Dialog con teclado), agregar producto al carrito público y enviar el pedido.
