"use client";

import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">{product.name}</CardTitle>
        <span className="font-medium">{formatCurrency(product.price, currency)}</span>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-4">
        <p className="text-sm text-muted-foreground">{product.description}</p>
        <Button
          size="sm"
          onClick={() =>
            addItem({ productId: product.id, name: product.name, unitPrice: product.price })
          }
        >
          Agregar
        </Button>
      </CardContent>
    </Card>
  );
}
