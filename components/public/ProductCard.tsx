"use client";

import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import type { Database } from "@/lib/types/database";

type Product = Database["public"]["Tables"]["products"]["Row"];

export function ProductCard({
  product,
  restaurantSlug,
  currency,
}: {
  product: Product;
  restaurantSlug: string;
  currency: string;
}) {
  const { addItem } = useCart(restaurantSlug);

  return (
    <Card className="overflow-hidden">
      <div className="flex gap-3 p-4">
        {product.image_url ? (
          <div className="aspect-square size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image_url}
              alt={product.name}
              className="size-full object-cover"
            />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base leading-snug">{product.name}</CardTitle>
            <span className="shrink-0 font-medium">{formatCurrency(product.price, currency)}</span>
          </div>
          {product.description ? (
            <p className="text-sm text-muted-foreground">{product.description}</p>
          ) : null}
          <Button
            className="min-h-11 self-start px-4"
            onClick={() =>
              addItem({ productId: product.id, name: product.name, unitPrice: product.price })
            }
          >
            Agregar
          </Button>
        </div>
      </div>
    </Card>
  );
}
