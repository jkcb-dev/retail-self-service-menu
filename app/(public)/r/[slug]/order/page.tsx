"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/utils/currency";
import { mapSupabaseError } from "@/lib/utils/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Database } from "@/lib/types/database";

type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"];

export default function OrderPage() {
  const { slug } = useParams<{ slug: string }>();
  const cart = useCart(slug);

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [tableRef, setTableRef] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("restaurants")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle()
      .then(({ data }) => setRestaurant(data));
  }, [slug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || cart.items.length === 0 || !restaurant) return;

    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("create_order_with_items", {
      p_restaurant_id: restaurant.id,
      p_customer_name: customerName,
      p_customer_note: customerNote,
      p_table_ref: tableRef,
      p_items: cart.items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
    });

    setSubmitting(false);

    if (rpcError) {
      setError(mapSupabaseError(rpcError));
      return;
    }

    cart.clear();
    setConfirmedOrderId(data.id);
  }

  if (confirmedOrderId) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-4 p-4 text-center">
        <h1 className="text-2xl font-semibold">¡Pedido enviado!</h1>
        <p className="text-muted-foreground">
          Tu pedido fue recibido y está siendo procesado por el restaurante.
        </p>
        <p className="text-sm text-muted-foreground">
          Número de pedido: <span className="font-mono">{confirmedOrderId.slice(0, 8)}</span>
        </p>
        <Link href={`/r/${slug}`} className="text-sm underline">
          Volver al menú
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 p-4">
      <div>
        <h1 className="text-2xl font-semibold">Tu pedido</h1>
        <Link href={`/r/${slug}`} className="text-sm text-muted-foreground underline">
          Volver al menú
        </Link>
      </div>

      {cart.items.length === 0 ? (
        <p className="text-muted-foreground">Tu carrito está vacío.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {cart.items.map((item) => (
            <Card key={item.productId}>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-base">{item.name}</CardTitle>
                <span className="text-sm text-muted-foreground">
                  {formatCurrency(item.unitPrice, restaurant?.currency ?? "USD")} x {item.quantity}
                </span>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => cart.updateQuantity(item.productId, item.quantity - 1)}
                  >
                    -
                  </Button>
                  <span>{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => cart.updateQuantity(item.productId, item.quantity + 1)}
                  >
                    +
                  </Button>
                </div>
                <Button variant="ghost" size="sm" onClick={() => cart.removeItem(item.productId)}>
                  Quitar
                </Button>
              </CardContent>
            </Card>
          ))}
          <p className="text-right font-semibold">
            Total: {formatCurrency(cart.total, restaurant?.currency ?? "USD")}
          </p>
        </div>
      )}

      {cart.items.length > 0 && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="customer-name">Tu nombre</Label>
            <Input
              id="customer-name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="table-ref">Mesa / para llevar</Label>
            <Input
              id="table-ref"
              placeholder="Mesa 4, para llevar..."
              value={tableRef}
              onChange={(e) => setTableRef(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="customer-note">Nota (opcional)</Label>
            <Textarea
              id="customer-note"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" disabled={submitting || !restaurant}>
            {submitting ? "Enviando..." : "Enviar pedido"}
          </Button>
        </form>
      )}
    </div>
  );
}
