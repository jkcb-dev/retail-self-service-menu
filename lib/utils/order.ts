// TODO: una vez que `supabase gen types` genere lib/types/database.ts (bloqueado por
// la creación del proyecto Supabase), reemplazar este tipo local por
// `Database['public']['Enums']['order_status']` para que el enum tenga una sola fuente.
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled";

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  preparing: "Preparando",
  ready: "Lista",
  delivered: "Entregada",
  cancelled: "Cancelada",
};

export function getNextAllowedStatuses(current: OrderStatus): OrderStatus[] {
  return TRANSITIONS[current];
}

export function isTerminalStatus(status: OrderStatus): boolean {
  return TRANSITIONS[status].length === 0;
}

export function getStatusLabel(status: OrderStatus): string {
  return STATUS_LABELS[status];
}
