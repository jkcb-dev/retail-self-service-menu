"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { getNextAllowedStatuses, getStatusLabel, type OrderStatus } from "@/lib/utils/order";
import type { OrderWithItems } from "@/hooks/useOrders";

function elapsedMinutes(createdAt: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
}

export function OrderCard({
  order,
  onStatusChange,
}: {
  order: OrderWithItems;
  onStatusChange: (orderId: string, next: OrderStatus) => void;
}) {
  const nextStatuses = getNextAllowedStatuses(order.status);

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle className="text-base">{order.customer_name}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {order.table_ref ?? "Sin mesa"} · hace {elapsedMinutes(order.created_at)} min
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ul className="flex flex-col gap-1 text-sm">
          {order.order_items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>
                {item.quantity}x {item.product_name}
              </span>
            </li>
          ))}
        </ul>
        {order.customer_note && (
          <p className="text-sm text-muted-foreground">Nota: {order.customer_note}</p>
        )}
        {nextStatuses.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((status) => (
              <Button
                key={status}
                className="min-h-11"
                variant={status === "cancelled" ? "destructive" : "outline"}
                onClick={() => onStatusChange(order.id, status)}
              >
                {getStatusLabel(status)}
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
