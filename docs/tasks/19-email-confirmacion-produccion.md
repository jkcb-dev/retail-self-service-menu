# Tarea: Reactivar confirmación de email + configuración de producción en Supabase Auth

## Objetivo
Durante desarrollo se desactivó "Confirm email" en Supabase Auth (Authentication → Providers → Email) para poder probar registro/login sin fricción. Antes de producción esto debe revertirse, y hay que configurar correctamente los redirects para el dominio real.

## Contexto obligatorio
- Esto es **principalmente configuración en el Dashboard de Supabase**, no código — pero sí requiere cambios en el flujo de la app para manejar el estado "email no confirmado" correctamente, que hoy no existe (el flujo asume que `signUp` deja al usuario con sesión activa de inmediato).
- Archivos relevantes: `app/(auth)/register/page.tsx` (llama `supabase.auth.signUp`), `app/(auth)/login/page.tsx`.
- Con "Confirm email" activado, `supabase.auth.signUp()` **no** devuelve una sesión activa hasta que el usuario haga click en el link del correo. El código actual en `register/page.tsx` hace `router.push('/dashboard')` inmediatamente después de un `signUp` exitoso — esto se rompe (redirige a un dashboard sin sesión válida, que el middleware `proxy.ts` rebotará a `/login`).

## Alcance exacto

### Configuración en Supabase Dashboard (documentar los pasos exactos en el PR, no solo "se hizo")
1. Authentication → Providers → Email → activar "Confirm email".
2. Authentication → URL Configuration → **Site URL**: cambiar de `http://localhost:3000` al dominio de producción una vez exista (coordinar con la tarea #23 de deploy — si esa tarea no está hecha todavía, dejar `http://localhost:3000` y anotar explícitamente en el PR que esto debe actualizarse cuando se despliegue).
3. Authentication → URL Configuration → **Redirect URLs**: agregar la URL de producción + `http://localhost:3000/**` para seguir permitiendo desarrollo local.
4. Authentication → Emails → revisar/personalizar el template de "Confirm signup" (al menos cambiar el nombre del remitente/asunto a algo con marca, no el default genérico de Supabase).

### Cambios de código requeridos
1. `app/(auth)/register/page.tsx`: después de un `signUp` exitoso, verificar si `data.session` es `null` (indica que se requiere confirmación). Si es `null`, **no** redirigir a `/dashboard` — mostrar una pantalla/mensaje: "Te enviamos un correo de confirmación a {email}. Revisa tu bandeja de entrada para continuar." (reemplaza el formulario, no un toast que desaparece).
2. `app/(auth)/login/page.tsx`: si `signInWithPassword` falla con el código de error específico de Supabase para email no confirmado (`error.code === 'email_not_confirmed'` — confirmar el código exacto contra la versión de `@supabase/supabase-js` instalada, puede variar), mostrar un mensaje específico en vez del genérico de `mapSupabaseError`: "Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada."
3. Agregar el mapeo de ese código en `lib/utils/errors.ts` con su test correspondiente (TDD: test primero).
4. Considerar (opcional, evaluar si el tiempo lo permite) un botón "Reenviar correo de confirmación" usando `supabase.auth.resend({ type: 'signup', email })`.

## Fuera de alcance
- Cambiar el proveedor de auth (OAuth social login, magic links) — no está en el spec original, no lo agregues.
- Personalización visual completa de los templates de correo (HTML custom) — el mínimo es cambiar remitente/asunto, no construir un sistema de templates.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Test en `lib/utils/errors.test.ts` para el nuevo código de error de email no confirmado.
3. Manual (requiere activar "Confirm email" en un ambiente de prueba, no en el proyecto de desarrollo activo si otros flujos dependen de que esté desactivado — coordinar con el resto del equipo antes de tocar esta config en el proyecto compartido): registrar un usuario nuevo → confirmar que se muestra la pantalla de "revisa tu correo" y NO se redirige a `/dashboard` sin sesión. Revisar el correo recibido (Supabase local usa Inbucket/Mailpit en `http://127.0.0.1:54324` si se prueba con `supabase start`) y confirmar que el link de confirmación funciona.
