"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isTerminalStatus } from "@/lib/utils/order";
import type { Database } from "@/lib/types/database";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];

export type OrderWithItems = Order & { order_items: OrderItem[] };

export function useOrders(
  restaurantId: string,
  options?: { onNewOrder?: (order: Order) => void }
) {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const onNewOrderRef = useRef(options?.onNewOrder);
  onNewOrderRef.current = options?.onNewOrder;

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        supabase.realtime.setAuth(session.access_token);
      }
      if (!active) return;

      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("restaurant_id", restaurantId)
        .not("status", "in", '("delivered","cancelled")')
        .order("created_at", { ascending: true });
      if (active && data) setOrders(data as OrderWithItems[]);
      if (!active) return;

      channel = supabase
        .channel(`orders-${restaurantId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "orders", filter: `restaurant_id=eq.${restaurantId}` },
          (payload: { new: Order }) => {
            if (isTerminalStatus(payload.new.status)) return;
            setOrders((prev) => [...prev, { ...payload.new, order_items: [] }]);
            onNewOrderRef.current?.(payload.new);
          }
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "orders", filter: `restaurant_id=eq.${restaurantId}` },
          (payload: { new: Order }) =>
            setOrders((prev) => {
              if (isTerminalStatus(payload.new.status)) {
                return prev.filter((o) => o.id !== payload.new.id);
              }
              return prev.map((o) => (o.id === payload.new.id ? { ...o, ...payload.new } : o));
            })
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "order_items" },
          (payload: { new: OrderItem }) => {
            const item = payload.new;
            setOrders((prev) =>
              prev.map((o) =>
                o.id === item.order_id ? { ...o, order_items: [...o.order_items, item] } : o
              )
            );
          }
        )
        .subscribe();
    }

    init();

    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [restaurantId]);

  return orders;
}
