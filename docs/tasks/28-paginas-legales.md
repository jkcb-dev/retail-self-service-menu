# Tarea: Páginas legales mínimas

## Objetivo
El portal público recolecta datos de clientes anónimos (`orders.customer_name`, `orders.customer_note`, `orders.table_ref`) sin ningún aviso de privacidad. Esta tarea agrega el mínimo legal razonable antes de operar con clientes reales — no pretende ser asesoría legal completa.

## Contexto obligatorio
- Esto es principalmente contenido estático, no lógica de negocio — bajo riesgo técnico, pero **debe** ser revisado por alguien con criterio legal real antes de publicarse en producción (dejarlo explícito en el PR: "contenido genérico, requiere revisión legal antes de producción real").
- El país/moneda del negocio (`restaurants.country`) sugiere que el marco legal relevante inicial es México (dado el ejemplo de datos de prueba usado durante el desarrollo, "Pizza House" con `country: MX`) — pero el sistema es multi-región por diseño (campo `country` por restaurante), así que el texto legal no puede asumir un único país; usar lenguaje genérico o parametrizado, no específico de una sola jurisdicción salvo que el negocio real operado sea de un país conocido.

## Alcance exacto
1. `app/(public)/privacidad/page.tsx` — política de privacidad: qué datos se recolectan (nombre, mesa, nota del pedido — no se recolectan datos de pago en V1, aclarar esto explícitamente ya que es relevante y tranquilizador para el usuario), para qué se usan (procesar el pedido, mostrarlo a la cocina), cuánto se conservan (hoy no hay política de retención/borrado automático — mencionar que se conservan indefinidamente hasta que se implemente lo contrario, no inventar una política de borrado que no existe en el código), y que no se comparten con terceros.
2. `app/(public)/terminos/page.tsx` — términos de servicio básicos: el pedido se confirma al enviarse, el pago se realiza presencialmente (no en la app, coherente con la decisión de producto ya tomada), el restaurante puede cancelar un pedido, no hay garantía de tiempos de preparación.
3. Enlazar ambas páginas desde el footer del layout público (`app/(public)/layout.tsx` si existe tras la Fase 2 — revisar si ya hay un layout compartido para el route group `(public)`, si no existe, agregar los links visibles al menos en `app/(public)/r/[slug]/order/page.tsx`, cerca del botón de envío del pedido, ya que es el punto donde se recolectan los datos).
4. Checkbox de aceptación (opcional pero recomendado) en el formulario de pedido: "Acepto los [términos] y la [política de privacidad]" antes de habilitar el botón de enviar — si se agrega, debe ser un `required` real que bloquee el submit, no decorativo.

## Fuera de alcance
- Cumplimiento GDPR completo (derecho al olvido automatizado, exportación de datos, DPO, etc.) — fuera de alcance para un MVP dirigido inicialmente a Latinoamérica; si el negocio se expande a la UE, es una tarea de compliance mucho mayor y separada.
- Textos legales específicos por país que varíen dinámicamente según `restaurants.country` — un solo texto genérico para todos los restaurantes es el alcance de esta tarea.

## Verificación
1. `npx tsc --noEmit`, `npm test`, `npm run build` limpios.
2. Ambas páginas accesibles públicamente sin sesión (`/privacidad`, `/terminos`) y enlazadas visiblemente desde el flujo de pedido.
3. Si se agregó el checkbox de aceptación: confirmar que el botón de enviar pedido permanece deshabilitado hasta marcarlo.
