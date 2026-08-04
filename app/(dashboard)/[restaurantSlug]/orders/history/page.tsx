"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils/currency";
import { getStatusLabel } from "@/lib/utils/order";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import type { Database } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PaginationControls } from "@/components/ui/pagination-controls";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Order = Database["public"]["Tables"]["orders"]["Row"];

const PAGE_SIZE = 25;

export default function OrdersHistoryPage() {
  const { restaurant } = useRestaurantMembership();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      const supabase = createClient();
      const { data, count } = await supabase
        .from("orders")
        .select("*", { count: "exact" })
        .eq("restaurant_id", restaurant.id)
        .in("status", ["delivered", "cancelled"])
        .order("created_at", { ascending: false })
        .range(from, to);
      setOrders(data ?? []);
      setTotalCount(count ?? 0);
      setLoading(false);
    }
    load();
  }, [restaurant.id, page]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Historial de órdenes</h1>
        <Link
          href={`/${restaurant.slug}/orders`}
          className="text-sm text-muted-foreground underline"
        >
          Volver a órdenes activas
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <p className="text-muted-foreground">No hay órdenes completadas o canceladas.</p>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-base">{order.customer_name}</CardTitle>
                  <span className="text-sm text-muted-foreground">
                    {getStatusLabel(order.status)}
                  </span>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{new Date(order.created_at).toLocaleString()}</span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(order.total, restaurant.currency)}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
          <PaginationControls
            page={page}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
