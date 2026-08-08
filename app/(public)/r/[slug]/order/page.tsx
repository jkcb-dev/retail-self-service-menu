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
import { FormError } from "@/components/ui/form-error";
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
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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
    if (submitting || cart.items.length === 0 || !restaurant || !acceptedTerms) return;

    setSubmitting(true);
    setError(null);

    const response = await fetch("/api/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_restaurant_id: restaurant.id,
        p_customer_name: customerName,
        p_customer_note: customerNote,
        p_table_ref: tableRef,
        p_items: cart.items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      }),
    });

    const payload = await response.json().catch(() => ({}));
    setSubmitting(false);

    if (!response.ok) {
      setError(
        mapSupabaseError({
          code: payload.code ?? String(response.status),
          message: payload.error,
        })
      );
      return;
    }

    cart.clear();
    setConfirmedOrderId(payload.id);
  }

  if (confirmedOrderId) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-4 p-4 pb-8 text-center">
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
    <div className="mx-auto flex max-w-md flex-col gap-6 p-4 pb-36">
      <div>
        <h1 className="text-2xl font-semibold">Tu pedido</h1>
        <Link href={`/r/${slug}`} className="text-sm text-muted-foreground underline">
          Volver al menú
        </Link>
      </div>

      {cart.items.length === 0 ? (
        <p className="text-muted-foreground">Tu carrito está vacío.</p>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {cart.items.map((item) => (
              <Card key={item.productId}>
                <CardHeader className="flex-row items-center justify-between gap-2">
                  <CardTitle className="text-base">{item.name}</CardTitle>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {formatCurrency(item.unitPrice, restaurant?.currency ?? "USD")} x {item.quantity}
                  </span>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="min-h-11 min-w-11"
                      aria-label={`Reducir cantidad de ${item.name}`}
                      onClick={() => cart.updateQuantity(item.productId, item.quantity - 1)}
                    >
                      -
                    </Button>
                    <span className="min-w-8 text-center">{item.quantity}</span>
                    <Button
                      variant="outline"
                      className="min-h-11 min-w-11"
                      aria-label={`Aumentar cantidad de ${item.name}`}
                      onClick={() => cart.updateQuantity(item.productId, item.quantity + 1)}
                    >
                      +
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    className="min-h-11"
                    onClick={() => cart.removeItem(item.productId)}
                  >
                    Quitar
                  </Button>
                </CardContent>
              </Card>
            ))}
            <p className="text-right text-lg font-semibold">
              Total: {formatCurrency(cart.total, restaurant?.currency ?? "USD")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="customer-name">Tu nombre</Label>
              <Input
                id="customer-name"
                required
                className="text-base md:text-base"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="table-ref">Mesa / para llevar</Label>
              <Input
                id="table-ref"
                placeholder="Mesa 4, para llevar..."
                className="text-base md:text-base"
                value={tableRef}
                onChange={(e) => setTableRef(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="customer-note">Nota (opcional)</Label>
              <Textarea
                id="customer-note"
                className="text-base md:text-base"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
              />
            </div>

            <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 size-5 shrink-0"
              />
              <span>
                Acepto los{" "}
                <Link href="/terminos" className="underline" target="_blank">
                  términos de servicio
                </Link>{" "}
                y la{" "}
                <Link href="/privacidad" className="underline" target="_blank">
                  política de privacidad
                </Link>
                .
              </span>
            </label>

            {error ? <FormError message={error} /> : null}

            <div className="fixed inset-x-0 bottom-0 border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button
                type="submit"
                className="min-h-11 w-full"
                disabled={submitting || !restaurant || !acceptedTerms}
              >
                {submitting ? "Enviando..." : "Enviar pedido"}
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                <Link href="/privacidad" className="underline">
                  Privacidad
                </Link>
                {" · "}
                <Link href="/terminos" className="underline">
                  Términos
                </Link>
              </p>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
