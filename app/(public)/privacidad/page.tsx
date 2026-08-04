export default function PrivacidadPage() {
  return (
    <div className="mx-auto max-w-2xl p-4 pb-8">
      <h1 className="mb-6 text-2xl font-semibold">Política de privacidad</h1>
      <div className="flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Esta plataforma permite a los clientes realizar pedidos en restaurantes participantes.
          A continuación se describe qué datos recopilamos y cómo los utilizamos.
        </p>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Datos que recopilamos</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Nombre del cliente (para identificar el pedido)</li>
            <li>Referencia de mesa o indicación de para llevar (opcional)</li>
            <li>Nota adicional sobre el pedido (opcional)</li>
          </ul>
          <p className="mt-2">
            No recopilamos datos de pago en esta versión de la plataforma. El pago se realiza
            presencialmente en el restaurante.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Uso de los datos</h2>
          <p>
            Los datos se utilizan exclusivamente para procesar y mostrar el pedido al personal
            del restaurante (cocina y servicio). No se comparten con terceros.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Conservación</h2>
          <p>
            Los pedidos y los datos asociados se conservan en la base de datos del restaurante
            de forma indefinida, hasta que se implemente una política de retención o borrado
            automático. El restaurante es responsable de gestionar estos datos conforme a la
            legislación aplicable en su jurisdicción.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Contacto</h2>
          <p>
            Para consultas sobre el tratamiento de tus datos, contacta directamente al
            restaurante donde realizaste tu pedido.
          </p>
        </section>

        <p className="text-xs italic">
          Este texto es genérico y debe ser revisado por un asesor legal antes de usarse en
          producción con clientes reales.
        </p>
      </div>
    </div>
  );
}
