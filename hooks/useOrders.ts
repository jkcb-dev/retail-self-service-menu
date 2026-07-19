"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/types/database";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];

export type OrderWithItems = Order & { order_items: OrderItem[] };

export function useOrders(restaurantId: string) {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function init() {
      // @supabase/ssr's browser client reads the session from cookies asynchronously.
      // Subscribing to Realtime before that finishes sends the request as `anon`, which
      // RLS silently filters out (no events ever arrive, no error either). Awaiting the
      // session first — and explicitly propagating it to the realtime client — avoids
      // the race.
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
        .order("created_at", { ascending: true });
      if (active && data) setOrders(data as OrderWithItems[]);
      if (!active) return;

      channel = supabase
        .channel(`orders-${restaurantId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "orders", filter: `restaurant_id=eq.${restaurantId}` },
          (payload: { new: Order }) =>
            setOrders((prev) => [...prev, { ...payload.new, order_items: [] }])
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "orders", filter: `restaurant_id=eq.${restaurantId}` },
          (payload: { new: Order }) =>
            setOrders((prev) =>
              prev.map((o) => (o.id === payload.new.id ? { ...o, ...payload.new } : o))
            )
        )
        .on(
          // order_items no tiene restaurant_id propio, así que no se puede filtrar en el servidor;
          // se filtra en el cliente contra las orders ya cargadas de este restaurante.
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
