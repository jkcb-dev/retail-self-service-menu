"use client";

import Link from "next/link";
import { useNewOrderAlert } from "@/hooks/useNewOrderAlert";
import { createClient } from "@/lib/supabase/client";
import { isTerminalStatus, type OrderStatus } from "@/lib/utils/order";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import { OrderCard } from "@/components/dashboard/OrderCard";
import { Button } from "@/components/ui/button";

export default function OrdersPage() {
  const { restaurant } = useRestaurantMembership();
  const { orders, soundEnabled, enableSound, disableSound } = useNewOrderAlert(
    restaurant.id
  );

  async function handleStatusChange(orderId: string, next: OrderStatus) {
    const supabase = createClient();
    await supabase.from("orders").update({ status: next }).eq("id", orderId);
  }

  const sorted = [...orders].sort((a, b) => {
    const aTerminal = isTerminalStatus(a.status);
    const bTerminal = isTerminalStatus(b.status);
    if (aTerminal !== bTerminal) return aTerminal ? 1 : -1;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Órdenes — {restaurant.name}</h1>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="min-h-11"
            nativeButton={false}
            render={<Link href={`/${restaurant.slug}/orders/history`} />}
          >
            Historial
          </Button>
          {soundEnabled ? (
            <Button variant="outline" className="min-h-11" onClick={disableSound}>
              Sonido activado
            </Button>
          ) : (
            <Button className="min-h-11" onClick={enableSound}>
              Activar notificaciones de sonido
            </Button>
          )}
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay órdenes activas.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((order) => (
            <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}
    </div>
  );
}
