# Menu Platform — TODO para producción

> Índice de trabajo pendiente después del MVP (Fase 1 + Fase 2, ya completo y validado).
> Cada tarea tiene su propio archivo en `docs/tasks/` con el spec exacto a ejecutar.
> **Regla para quien ejecute esto:** cada spec es la fuente de verdad para esa tarea. Si algo no está en el spec, no está en el alcance — no improvisar decisiones de arquitectura nuevas sin marcarlas explícitamente como pregunta abierta en el PR. Si tienes duda real sobre una decisión que el spec no cubre, **detente y pregunta antes de inventar** — no asumas y sigas.

## Cómo usar esto

1. Trabajar las tareas en el orden de prioridad de abajo, no en el orden numérico del archivo. **La Prioridad 0 va primero siempre, sin excepción** — ver por qué abajo.
2. Una tarea = un PR. No mezclar dos tareas en un mismo PR. Si una tarea se siente grande al ejecutarla (#16, #17, #20, #21, #23, #26, #29 son las de mayor riesgo), dividirla en sub-PRs con su propio checkpoint en vez de un solo PR gigante — es más fácil de revisar y de detectar dónde se rompió algo.
3. Antes de dar una tarea por terminada: correr `npm test`, `npx tsc --noEmit`, y `npm run build` — los tres deben pasar limpio. Cada spec además tiene su propia sección de verificación específica.
4. **Evidencia requerida en cada PR, no basta con "ya lo probé":**
   - Output crudo pegado de cada comando de verificación (no un resumen tipo "los tests pasan" — pegar el output real de la terminal).
   - Si la tarea toca algo visual o de flujo en el navegador: capturas de pantalla del resultado real, no una descripción.
   - Si la tarea toca RLS/SQL: output real de `supabase test db` (requiere Docker corriendo — `docker info` para confirmar).
   - **Motivo de esta regla, no es burocracia gratuita**: los 4 bugs reales encontrados durante Fase 1/2 (ver notas de contexto en varios specs) — un botón que rompía semántica de accesibilidad, un Select mostrando un UUID crudo, una condición de carrera de auth/Realtime, y dos bugs de permisos en los propios tests pgTAP — **ninguno lo detectaba `tsc --noEmit` ni `npm run build`**. Solo aparecieron al abrir un navegador real o correr los tests contra Postgres real. Un PR que solo dice "compila y los tests pasan" no es evidencia suficiente de que algo funciona.
5. El proyecto ya tiene principios de arquitectura fijados en el propio código — **leer `lib/supabase/`, `hooks/`, y una página existente de `app/(dashboard)/` antes de escribir código nuevo**, para copiar el patrón, no inventar uno nuevo.
6. **Configuración de servicios externos (Vercel, Sentry, dashboards de Supabase Auth/Storage) la hace una persona, no se delega a ciegas** — nadie puede auditar desde el código si un click en un dashboard externo se hizo correctamente. Si una tarea requiere esto, pausar y pedir que la persona lo haga, documentando los pasos exactos en el PR.
7. **Usar graphify antes de explorar el código a mano.** El proyecto ya tiene un grafo de conocimiento en `graphify-out/` y una regla en `.cursor/rules/graphify.mdc` (`alwaysApply: true`, Cursor la carga solo) que exige correr `graphify query "<pregunta>"` / `graphify path "<A>" "<B>"` / `graphify explain "<concepto>"` antes de usar Read/Grep/Bash para orientarse — devuelve un subgrafo acotado en vez de tener que releer archivos completos o adivinar relaciones entre módulos. Después de cada tarea, correr `graphify update .` para mantenerlo sincronizado (gratis, solo AST, sin costo de LLM). Si usas Claude Code en vez de Cursor para alguna tarea, la misma regla ya está en `CLAUDE.md` — no hay que configurar nada extra.

## Prioridad 0 — antes que cualquier otra tarea de la lista

| # | Tarea | Spec | Por qué va primero |
|---|---|---|---|
| 0 | Deploy a Vercel + CI/CD | [docs/tasks/23-deploy-cicd.md](docs/tasks/23-deploy-cicd.md) | Una vez que CI bloquea el merge sin `tsc`+`test`+`build` en verde, esos tres checks dejan de depender de que quien ejecute la tarea los haya corrido honestamente — los hace cumplir un sistema externo, no una promesa. Todo lo demás se vuelve más seguro después de esto. |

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
| 8 | Responsividad móvil del portal público | [docs/tasks/25-responsividad-movil.md](docs/tasks/25-responsividad-movil.md) |
| 9 | Paginación en listas | [docs/tasks/26-paginacion.md](docs/tasks/26-paginacion.md) |

## Prioridad 🟢 — calidad, se puede iterar post-lanzamiento

| # | Tarea | Spec |
|---|---|---|
| 10 | Tests de componentes/páginas React | [docs/tasks/22-tests-componentes.md](docs/tasks/22-tests-componentes.md) |
| 11 | Auditoría de accesibilidad (WCAG 2.1 AA) | [docs/tasks/24-accesibilidad.md](docs/tasks/24-accesibilidad.md) |
| 12 | Estados de carga/vacío/error pulidos | [docs/tasks/27-estados-ui.md](docs/tasks/27-estados-ui.md) |
| 13 | Páginas legales mínimas | [docs/tasks/28-paginas-legales.md](docs/tasks/28-paginas-legales.md) |

## Prioridad 🎨 — diseño

| # | Tarea | Spec |
|---|---|---|
| 14 | Modernizar el diseño / UI template | [docs/tasks/29-diseno-moderno.md](docs/tasks/29-diseno-moderno.md) |

## Explícitamente fuera de alcance (decisión ya tomada, no hay que "arreglarlo")

- **Pagos en V1** — el cliente ordena online y paga presencialmente, por diseño.
- **CAPTCHA avanzado / WAF** — se acepta el riesgo de abuso básico por ahora (ver tarea #17 para el mínimo aceptable).

## Revisión antes de mergear

Ningún PR se mergea sin revisión contra el spec exacto de su tarea (no una revisión general de "se ve bien") — si quien revisa no fue quien escribió el spec, debe leer el archivo de `docs/tasks/` correspondiente línea por línea contra el diff antes de aprobar.
