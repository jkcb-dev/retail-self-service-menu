export default function TerminosPage() {
  return (
    <div className="mx-auto max-w-2xl p-4 pb-8">
      <h1 className="mb-6 text-2xl font-semibold">Términos de servicio</h1>
      <div className="flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Al utilizar esta plataforma para realizar un pedido, aceptas los siguientes términos.
        </p>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Confirmación del pedido</h2>
          <p>
            El pedido se considera enviado cuando presionas el botón de confirmación y recibes
            un número de pedido. El restaurante puede confirmar, modificar o cancelar el pedido
            según disponibilidad.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Pago</h2>
          <p>
            El pago se realiza presencialmente en el restaurante. Esta plataforma no procesa
            pagos en línea en la versión actual.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Cancelaciones</h2>
          <p>
            El restaurante se reserva el derecho de cancelar un pedido si un producto no está
            disponible o por otras razones operativas. En ese caso, el personal te informará
            directamente.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Tiempos de preparación</h2>
          <p>
            No se garantizan tiempos específicos de preparación o entrega. Los tiempos pueden
            variar según la demanda y las condiciones del restaurante.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-medium text-foreground">Responsabilidad</h2>
          <p>
            Cada restaurante es responsable de la preparación, calidad y entrega de los
            productos solicitados. La plataforma actúa únicamente como intermediario tecnológico
            para transmitir el pedido.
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
