import { Badge } from "@/components/ui/badge";
import { getStatusLabel, type OrderStatus } from "@/lib/utils/order";

const VARIANT_BY_STATUS: Record<OrderStatus, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  confirmed: "secondary",
  preparing: "secondary",
  ready: "default",
  delivered: "default",
  cancelled: "destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={VARIANT_BY_STATUS[status]}>{getStatusLabel(status)}</Badge>;
}
