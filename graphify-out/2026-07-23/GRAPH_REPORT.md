# Graph Report - menu-platform  (2026-07-23)

## Corpus Check
- 93 files · ~146,670 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 537 nodes · 569 edges · 58 communities (42 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `71313d54`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- devDependencies
- compilerOptions
- dependencies
- include
- package.json
- layout.tsx
- cn
- eslint.config.mjs
- next.config.ts
- postcss.config.mjs
- What You Must Do When Invoked
- components.json
- dialog.tsx
- graphify reference: extra exports and benchmark
- graphify reference: query, path, explain
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: incremental update and cluster-only
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- CLAUDE.md
- CLAUDE.md
- extraction-spec.md
- errors.ts
- currency.ts
- badge.tsx
- slug.ts
- middleware.ts
- layout.tsx
- order.ts
- proxy.ts
- useOrders.test.tsx
- page.tsx
- page.tsx
- page.tsx
- page.tsx
- page.tsx
- TODO.md
- Tarea: Observabilidad — monitoreo de errores y logging
- Tarea: Modernizar el diseño / UI template
- Tarea: Subida real de imágenes (Supabase Storage)
- Tarea: Tests de componentes/páginas React
- Tarea: Deploy a Vercel + CI/CD
- Tarea: Estados de carga/vacío/error más pulidos
- Tarea: Página `/settings/members` — invitar y gestionar staff
- Tarea: Mitigación de abuso real en el pedido público
- Tarea: Paginación en listas (productos, categorías, órdenes)
- Tarea: Página `/settings` — editar info del restaurante
- Tarea: Notificación de pedido nuevo en cocina
- Tarea: Auditoría de accesibilidad (WCAG 2.1 AA)
- Tarea: Pase de responsividad móvil (portal público)
- Tarea: Páginas legales mínimas

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `compilerOptions` - 16 edges
3. `What You Must Do When Invoked` - 12 edges
4. `/graphify` - 10 edges
5. `Menu Platform — TODO para producción` - 9 edges
6. `graphify reference: extra exports and benchmark` - 8 edges
7. `Tarea: Página `/settings` — editar info del restaurante` - 7 edges
8. `Tarea: Página `/settings/members` — invitar y gestionar staff` - 7 edges
9. `Tarea: Mitigación de abuso real en el pedido público` - 7 edges
10. `scripts` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Card()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts
- `CardHeader()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts
- `CardTitle()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts
- `CardDescription()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts
- `CardAction()` --calls--> `cn()`  [EXTRACTED]
  components/ui/card.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (58 total, 16 thin omitted)

### Community 0 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, jsdom, devDependencies, eslint, eslint-config-next, jsdom, supabase (+23 more)

### Community 1 - "compilerOptions"
Cohesion: 0.06
Nodes (30): ./*, dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+22 more)

### Community 2 - "dependencies"
Cohesion: 0.07
Nodes (29): @base-ui/react, class-variance-authority, clsx, lucide-react, next, next-themes, dependencies, @base-ui/react (+21 more)

### Community 3 - "include"
Cohesion: 0.25
Nodes (5): MemberRole, Restaurant, RestaurantMembership, RestaurantMembershipContext, RestaurantMembershipProvider()

### Community 4 - "package.json"
Cohesion: 0.18
Nodes (10): name, private, scripts, build, dev, lint, start, test (+2 more)

### Community 5 - "layout.tsx"
Cohesion: 0.40
Nodes (3): geistMono, geistSans, metadata

### Community 6 - "cn"
Cohesion: 0.05
Nodes (47): Badge(), badgeVariants, Button(), buttonVariants, Card(), CardAction(), CardContent(), CardDescription() (+39 more)

### Community 11 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (24): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+16 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "dialog.tsx"
Cohesion: 0.43
Nodes (3): CreateRestaurantDialog(), COUNTRY_OPTIONS, CreateRestaurantForm()

### Community 14 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 15 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 16 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 17 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 18 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 27 - "errors.ts"
Cohesion: 0.50
Nodes (3): KNOWN_CODE_MESSAGES, mapSupabaseError(), SupabaseLikeError

### Community 29 - "badge.tsx"
Cohesion: 0.60
Nodes (3): CartItem, storageKey(), useCart()

### Community 31 - "middleware.ts"
Cohesion: 0.70
Nodes (4): isPublicRoute(), PUBLIC_EXACT, PUBLIC_PREFIXES, updateSession()

### Community 33 - "order.ts"
Cohesion: 0.11
Nodes (20): OrdersPage(), elapsedMinutes(), OrderCard(), OrderStatusBadge(), VARIANT_BY_STATUS, Order, OrderItem, OrderWithItems (+12 more)

### Community 37 - "useOrders.test.tsx"
Cohesion: 0.11
Nodes (16): CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json, Tables (+8 more)

### Community 41 - "page.tsx"
Cohesion: 0.24
Nodes (6): Category, Product, MenuHeader(), Restaurant, Product, ProductCard()

### Community 43 - "TODO.md"
Cohesion: 0.22
Nodes (8): Alcance exacto, Cambios de código requeridos, Configuración en Supabase Dashboard (documentar los pasos exactos en el PR, no solo "se hizo"), Contexto obligatorio, Fuera de alcance, Objetivo, Tarea: Reactivar confirmación de email + configuración de producción en Supabase Auth, Verificación

### Community 44 - "Tarea: Observabilidad — monitoreo de errores y logging"
Cohesion: 0.18
Nodes (10): 1. Sentry (o alternativa equivalente — Highlight.io, LogRocket; elegir Sentry si no hay razón para otra cosa, es el estándar de facto para Next.js), 2. Captura de errores en el punto central de mapeo, 3. Error boundary de Next.js, 4. Alertas mínimas, Alcance exacto, Contexto obligatorio, Fuera de alcance, Objetivo (+2 more)

### Community 45 - "Tarea: Modernizar el diseño / UI template"
Cohesion: 0.18
Nodes (10): 1. Sistema de diseño (definir antes de tocar componentes), 2. Sidebar real del dashboard, 3. Dark mode, 4. Portal público (`/r/[slug]`) — la cara del producto de cara al cliente final, Alcance exacto, Contexto obligatorio — leer antes de tocar nada, Fuera de alcance, Objetivo (+2 more)

### Community 46 - "Tarea: Subida real de imágenes (Supabase Storage)"
Cohesion: 0.20
Nodes (9): 1. Buckets y políticas (SQL o Dashboard, documentar cuál), 2. Componente de upload reutilizable, 3. Integración, Alcance exacto, Contexto obligatorio, Fuera de alcance, Objetivo, Tarea: Subida real de imágenes (Supabase Storage) (+1 more)

### Community 47 - "Tarea: Tests de componentes/páginas React"
Cohesion: 0.20
Nodes (9): Alcance exacto (priorizado, no todo es igual de urgente), Contexto obligatorio, Explícitamente no cubierto en esta tarea (para no inflar el alcance), Fuera de alcance, Objetivo, Prioridad alta — formularios con lógica no trivial, Prioridad media — flujo público crítico, Tarea: Tests de componentes/páginas React (+1 more)

### Community 48 - "Tarea: Deploy a Vercel + CI/CD"
Cohesion: 0.10
Nodes (18): 1. Deploy a Vercel, 2. CI con GitHub Actions, 3. Regla de protección de rama (documentar, es config de GitHub, no de código), Alcance exacto, Contexto obligatorio, Fuera de alcance, Objetivo, Tarea: Deploy a Vercel + CI/CD (+10 more)

### Community 49 - "Tarea: Estados de carga/vacío/error más pulidos"
Cohesion: 0.20
Nodes (9): 1. Skeletons, 2. Estados vacíos con acción, 3. Estados de error, Alcance exacto, Contexto obligatorio — dónde están los "Cargando..." exactos a reemplazar, Fuera de alcance, Objetivo, Tarea: Estados de carga/vacío/error más pulidos (+1 more)

### Community 50 - "Tarea: Página `/settings/members` — invitar y gestionar staff"
Cohesion: 0.22
Nodes (8): Alcance exacto, Contexto obligatorio (leer antes de escribir código), Diseño de la función: no hay sistema de invitación por correo todavía, Fuera de alcance (no hacer), Nueva migración: `supabase/migrations/003_invite_members.sql`, Objetivo, Tarea: Página `/settings/members` — invitar y gestionar staff, Verificación

### Community 51 - "Tarea: Mitigación de abuso real en el pedido público"
Cohesion: 0.22
Nodes (8): Alcance exacto, Contexto obligatorio, Diseño de la solución, Fuera de alcance, Objetivo, Rate limiting por IP a nivel de base de datos (sin Edge Function, más simple de operar), Tarea: Mitigación de abuso real en el pedido público, Verificación

### Community 52 - "Tarea: Paginación en listas (productos, categorías, órdenes)"
Cohesion: 0.22
Nodes (8): Alcance exacto, Categorías y productos (dashboard) — paginación simple, Contexto obligatorio — dónde están las consultas exactas a modificar, Fuera de alcance, Objetivo, Tarea: Paginación en listas (productos, categorías, órdenes), Verificación, Órdenes en tiempo real — decisión de diseño explícita

### Community 53 - "Tarea: Página `/settings` — editar info del restaurante"
Cohesion: 0.25
Nodes (7): Alcance exacto, Contexto obligatorio, Decisión ya tomada: el slug NO es editable en esta tarea, Fuera de alcance, Objetivo, Tarea: Página `/settings` — editar info del restaurante, Verificación

### Community 54 - "Tarea: Notificación de pedido nuevo en cocina"
Cohesion: 0.29
Nodes (6): Alcance exacto, Contexto obligatorio, Fuera de alcance, Objetivo, Tarea: Notificación de pedido nuevo en cocina, Verificación

### Community 55 - "Tarea: Auditoría de accesibilidad (WCAG 2.1 AA)"
Cohesion: 0.29
Nodes (6): Alcance exacto, Contexto obligatorio, Fuera de alcance, Objetivo, Tarea: Auditoría de accesibilidad (WCAG 2.1 AA), Verificación

### Community 56 - "Tarea: Pase de responsividad móvil (portal público)"
Cohesion: 0.29
Nodes (6): Alcance exacto, Contexto obligatorio, Fuera de alcance, Objetivo, Tarea: Pase de responsividad móvil (portal público), Verificación

### Community 57 - "Tarea: Páginas legales mínimas"
Cohesion: 0.29
Nodes (6): Alcance exacto, Contexto obligatorio, Fuera de alcance, Objetivo, Tarea: Páginas legales mínimas, Verificación

## Knowledge Gaps
- **273 isolated node(s):** `Cómo usar esto`, `Prioridad 0 — antes que cualquier otra tarea de la lista`, `Prioridad 🔴 — bloqueante para producción real`, `Prioridad 🟡 — importante antes de una operación seria`, `Prioridad 🟢 — calidad, se puede iterar post-lanzamiento` (+268 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `devDependencies` connect `devDependencies` to `package.json`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **What connects `Cómo usar esto`, `Prioridad 0 — antes que cualquier otra tarea de la lista`, `Prioridad 🔴 — bloqueante para producción real` to the rest of the system?**
  _273 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.05487269534679543 - nodes in this community are weakly interconnected._