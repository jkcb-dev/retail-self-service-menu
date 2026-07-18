"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// TODO: reemplazar estos tipos manuales por `Database['public']['Tables']['orders']['Row']`
// y `Database['public']['Tables']['order_items']['Row']` una vez que exista lib/types/database.ts
// (bloqueado hasta que se cree el proyecto Supabase).
type Order = {
  id: string;
  restaurant_id: string;
  customer_name: string;
  status: string;
  total: number;
  created_at: string;
  [key: string]: unknown;
};

type OrderItem = {
  id: string;
  order_id: string;
  product_name: string;
  quantity: number;
  [key: string]: unknown;
};

export type OrderWithItems = Order & { order_items: OrderItem[] };

export function useOrders(restaurantId: string) {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function loadInitial() {
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("restaurant_id", restaurantId)
        .order("created_at", { ascending: true });
      if (active && data) setOrders(data as OrderWithItems[]);
    }
    loadInitial();

    const channel = supabase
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

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [restaurantId]);

  return orders;
}
