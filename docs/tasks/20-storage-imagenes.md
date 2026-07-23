# Tarea: Subida real de imágenes (Supabase Storage)

## Objetivo
`restaurants.logo_url`, `restaurants.cover_url`, y `products.image_url` son campos de texto plano hoy — el usuario tiene que pegar una URL externa a mano. Esta tarea agrega subida real de archivos vía Supabase Storage.

## Contexto obligatorio
- Los inputs de texto plano ya existen en: `components/dashboard/CreateRestaurantForm.tsx` (no tiene campos de imagen todavía — si la tarea #15 ya se hizo, están en `settings/page.tsx`) y `app/(dashboard)/[restaurantSlug]/menu/products/[id]/page.tsx` (`p-image` input). Esta tarea **reemplaza** esos inputs de texto por un componente de upload, no los elimina — el campo sigue siendo una URL en la base de datos, solo cambia cómo se llena.
- Patrón de mutación: sigue usando `createClient()` de `lib/supabase/client.ts` — Storage tiene su propio cliente vía `supabase.storage.from(bucket)`.

## Alcance exacto

### 1. Buckets y políticas (SQL o Dashboard, documentar cuál)
Dos buckets:
- `restaurant-assets` — logos y covers. Público de lectura (cualquiera debe poder ver el logo en el menú público `/r/[slug]`), escritura restringida a miembros del restaurante dueño del archivo.
- `product-images` — igual, público de lectura, escritura restringida a manager/owner del restaurante.

Path convention obligatoria (para poder atar la política de escritura al `restaurant_id` vía el nombre del archivo): `{restaurant_id}/{filename}`. Ejemplo: `f0262500-.../logo.png`.

Política de Storage (vía SQL, `supabase/migrations/00X_storage_buckets.sql`):
```sql
insert into storage.buckets (id, name, public) values ('restaurant-assets', 'restaurant-assets', true);
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);

create policy "restaurant_assets_public_read" on storage.objects
  for select using (bucket_id = 'restaurant-assets');

create policy "restaurant_assets_manager_write" on storage.objects
  for insert with check (
    bucket_id = 'restaurant-assets'
    and public.is_manager((storage.foldername(name))[1]::uuid)
  );

-- repetir el mismo patrón para 'product-images' y para update/delete
```
Revisar que `storage.foldername(name)` devuelva el primer segmento del path como el `restaurant_id` — probarlo manualmente en el SQL editor antes de asumir la sintaxis exacta, la función varía sutilmente entre versiones de Supabase.

### 2. Componente de upload reutilizable
`components/ui/image-upload.tsx` (o `components/dashboard/ImageUpload.tsx`, seguir la convención: si es agnóstico de dominio va en `components/ui/`, si conoce "restaurante"/"producto" va en `components/dashboard/` — un uploader genérico de imagen es agnóstico, ponerlo en `components/ui/`):
- Input de archivo + preview de la imagen actual.
- Al seleccionar un archivo: `supabase.storage.from(bucket).upload(path, file, { upsert: true })`, luego `getPublicUrl(path)` para obtener la URL a guardar en la columna correspondiente.
- Validar tipo de archivo (solo imágenes: `image/png`, `image/jpeg`, `image/webp`) y tamaño máximo (sugerido: 5MB) **antes** de subir, mostrando error si no cumple.
- Estado de carga visible mientras sube (spinner o texto "Subiendo...").

### 3. Integración
- `settings/page.tsx` (tarea #15): reemplazar los inputs de texto de `logo_url`/`cover_url` por `<ImageUpload bucket="restaurant-assets" restaurantId={restaurant.id} value={logoUrl} onChange={setLogoUrl} />`.
- `products/[id]/page.tsx`: reemplazar el input `p-image` por el mismo componente con `bucket="product-images"`.

## Fuera de alcance
- Recorte/edición de imágenes (crop, resize) en el cliente — subir el archivo tal cual, sin procesamiento. Si el tamaño es un problema real después del lanzamiento, es una tarea aparte.
- CDN o transformaciones de imagen server-side (Supabase tiene esto como feature paga en algunos planes) — no configurarlo a menos que ya esté disponible sin costo extra en el plan actual.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Manual: subir un logo como owner → confirmar que la URL pública se guarda en `restaurants.logo_url` y la imagen se ve en `/r/[slug]` sin necesitar sesión (bucket público). Intentar subir un archivo no-imagen → debe rechazarse client-side con mensaje claro. Como usuario sin membresía en ese restaurante, intentar subir directo vía `supabase.storage` a ese path (simulado, ej. desde la consola del navegador) → debe fallar por la política de Storage.
