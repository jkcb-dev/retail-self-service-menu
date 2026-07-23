# Menu Platform — TODO para producción

> Índice de trabajo pendiente después del MVP (Fase 1 + Fase 2, ya completo y validado).
> Cada tarea tiene su propio archivo en `docs/tasks/` con el spec exacto a ejecutar.
> **Regla para quien ejecute esto:** cada spec es la fuente de verdad para esa tarea. Si algo no está en el spec, no está en el alcance — no improvisar decisiones de arquitectura nuevas sin marcarlas explícitamente como pregunta abierta en el PR.

## Cómo usar esto

1. Trabajar las tareas en el orden de prioridad de abajo, no en el orden numérico del archivo.
2. Una tarea = un PR. No mezclar dos tareas en un mismo PR.
3. Antes de dar una tarea por terminada: correr `npm test`, `npx tsc --noEmit`, y `npm run build` — los tres deben pasar limpio. Cada spec además tiene su propia sección de verificación específica.
4. El proyecto ya tiene principios de arquitectura fijados en `.claude/plans/` (si existe) y en el propio código — **leer `lib/supabase/`, `hooks/`, y una página existente de `app/(dashboard)/` antes de escribir código nuevo**, para copiar el patrón, no inventar uno nuevo.

## Prioridad 🔴 — bloqueante para producción real

| # | Tarea | Spec |
|---|---|---|
| 1 | Página `/settings/members` — invitar y gestionar staff | [docs/tasks/16-settings-members.md](docs/tasks/16-settings-members.md) |
| 2 | Página `/settings` — editar info del restaurante | [docs/tasks/15-settings-page.md](docs/tasks/15-settings-page.md) |
| 3 | Notificación de pedido nuevo en cocina | [docs/tasks/18-notificacion-pedido-nuevo.md](docs/tasks/18-notificacion-pedido-nuevo.md) |
| 4 | Mitigación de abuso real en el pedido público | [docs/tasks/17-mitigacion-abuso.md](docs/tasks/17-mitigacion-abuso.md) |

## Prioridad 🟡 — importante antes de una operación seria

| # | Tarea | Spec |
|---|---|---|
| 5 | Reactivar confirmación de email + config de producción | [docs/tasks/19-email-confirmacion-produccion.md](docs/tasks/19-email-confirmacion-produccion.md) |
| 6 | Subida real de imágenes (Supabase Storage) | [docs/tasks/20-storage-imagenes.md](docs/tasks/20-storage-imagenes.md) |
| 7 | Monitoreo de errores y logging | [docs/tasks/21-observabilidad.md](docs/tasks/21-observabilidad.md) |
| 8 | Deploy a Vercel + CI/CD | [docs/tasks/23-deploy-cicd.md](docs/tasks/23-deploy-cicd.md) |
| 9 | Responsividad móvil del portal público | [docs/tasks/25-responsividad-movil.md](docs/tasks/25-responsividad-movil.md) |
| 10 | Paginación en listas | [docs/tasks/26-paginacion.md](docs/tasks/26-paginacion.md) |

## Prioridad 🟢 — calidad, se puede iterar post-lanzamiento

| # | Tarea | Spec |
|---|---|---|
| 11 | Tests de componentes/páginas React | [docs/tasks/22-tests-componentes.md](docs/tasks/22-tests-componentes.md) |
| 12 | Auditoría de accesibilidad (WCAG 2.1 AA) | [docs/tasks/24-accesibilidad.md](docs/tasks/24-accesibilidad.md) |
| 13 | Estados de carga/vacío/error pulidos | [docs/tasks/27-estados-ui.md](docs/tasks/27-estados-ui.md) |
| 14 | Páginas legales mínimas | [docs/tasks/28-paginas-legales.md](docs/tasks/28-paginas-legales.md) |

## Prioridad 🎨 — diseño

| # | Tarea | Spec |
|---|---|---|
| 15 | Modernizar el diseño / UI template | [docs/tasks/29-diseno-moderno.md](docs/tasks/29-diseno-moderno.md) |

## Explícitamente fuera de alcance (decisión ya tomada, no hay que "arreglarlo")

- **Pagos en V1** — el cliente ordena online y paga presencialmente, por diseño.
- **CAPTCHA avanzado / WAF** — se acepta el riesgo de abuso básico por ahora (ver tarea #17 para el mínimo aceptable).
