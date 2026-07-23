# Tarea: Deploy a Vercel + CI/CD

> **Esta es la Prioridad 0 del `TODO.md` — se ejecuta antes que cualquier otra tarea de la lista.** Razón: una vez que CI bloquea el merge sin `tsc`/`test`/`build` en verde, esos checks dejan de depender de que quien ejecute cada tarea posterior los haya corrido honestamente — los hace cumplir un sistema externo. Todas las demás tareas se vuelven más seguras después de esta.

## Objetivo
El proyecto solo ha corrido en local (`npm run dev` / `npm run build`) hasta ahora. Esta tarea lo lleva a un deploy real y automatiza que tests/build corran antes de mergear cualquier cambio.

## Contexto obligatorio
- El stack es Next.js 16 (App Router, Turbopack) + Supabase — Vercel es la plataforma indicada por el propio stack elegido en el spec original del proyecto.
- Variables de entorno necesarias (ver `.env.local`, **no** copiar los valores reales a ningún archivo versionado): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
- El repo ya tiene `.gitignore` correcto para `.env*` — confirmar que sigue así antes de tocar nada, no relajar esa regla.

## Alcance exacto

### 1. Deploy a Vercel
1. Conectar el repo de GitHub del proyecto a un nuevo proyecto de Vercel (requiere que el repo esté en GitHub — si todavía es solo local, hacer `git remote add origin ...` y `git push` primero; **esto requiere una cuenta/repo de GitHub del usuario, no se puede automatizar sin sus credenciales** — coordinar con el usuario antes de este paso).
2. Configurar las 3 variables de entorno de arriba en Vercel → Settings → Environment Variables, para los ambientes Production y Preview.
3. Confirmar que el build de Vercel usa el mismo comando (`next build`, ya default) y que Turbopack no causa problemas en el entorno de build de Vercel (a veces difiere de local).
4. Una vez desplegado, actualizar en Supabase Dashboard → Authentication → URL Configuration los campos Site URL / Redirect URLs con el dominio real de Vercel (coordinar con la tarea #19, que también toca esta configuración — no pisar el trabajo del otro, avisar en el PR si ambas tareas se hacen en paralelo).

### 2. CI con GitHub Actions
Crear `.github/workflows/ci.yml`:
```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm test
      - run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
```
**Nota de versión de Node**: el proyecto se desarrolló con Node v25.9.0 localmente, lo cual ya causó un bug real (`localStorage` experimental de Node interfiriendo con los tests de Vitest+jsdom, resuelto con `NODE_OPTIONS=--no-experimental-webstorage` en los scripts de `package.json` — ver `package.json`). **No asumas que Node 25 es lo correcto para CI** — usar una versión LTS (22.x) en el workflow de arriba es intencional y más seguro para un entorno reproducible; si CI falla por diferencias de versión, es una señal real a investigar, no algo para silenciar.
Confirmar que `npm test` (que ya incluye el flag `NODE_OPTIONS=--no-experimental-webstorage` en su script) sigue funcionando igual en Node 22 LTS — no debería requerir el flag ahí ya que el bug es específico de Node 25, pero no hace daño dejarlo.

Agregar los secrets `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en GitHub → Settings → Secrets (usar los valores de desarrollo, no producción, para que el build de CI no dependa de credenciales sensibles de prod).

### 3. Regla de protección de rama (documentar, es config de GitHub, no de código)
En GitHub → Settings → Branches → Branch protection rule para `main`: requerir que el check de CI pase antes de poder mergear.

## Fuera de alcance
- Ambientes de staging separados (Supabase + Vercel preview con su propia base de datos) — esta tarea solo cubre un ambiente de producción único. Separar staging/prod es una tarea de infraestructura más grande, fuera de alcance aquí; documentar como limitación conocida en el PR.
- Migraciones automáticas de base de datos en el pipeline de CI/CD (`supabase db push` automático al mergear) — por ahora las migraciones se siguen aplicando manualmente, como se ha hecho hasta ahora. Automatizarlo con seguridad (rollback, etc.) es una tarea aparte.

## Verificación
1. Abrir un PR de prueba (puede ser un cambio trivial, como un typo en un comentario) y confirmar que el workflow de GitHub Actions corre y pasa.
2. Confirmar que el deploy de Vercel sirve la app correctamente en la URL de producción/preview, y que el login/registro funcionan contra el Supabase real (no local).
3. Confirmar que un PR con un test roto **no** puede mergearse si la protección de rama está activa.
