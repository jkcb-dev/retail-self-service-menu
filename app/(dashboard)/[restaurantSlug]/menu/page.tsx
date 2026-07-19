"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils/currency";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import type { Database } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Product = Database["public"]["Tables"]["products"]["Row"] & {
  menu_categories: { name: string } | null;
};

export default function MenuPage() {
  const { restaurant, role } = useRestaurantMembership();
  const canEdit = role === "owner" || role === "manager";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadProducts() {
    const supabase = createClient();
    const { data } = await supabase
      .from("products")
      .select("*, menu_categories(name)")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order", { ascending: true });
    setProducts((data as Product[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurant.id]);

  async function toggleAvailability(product: Product) {
    const supabase = createClient();
    await supabase
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", product.id);
    loadProducts();
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Menú — {restaurant.name}</h1>
          <Link
            href={`/${restaurant.slug}/menu/categories`}
            className="text-sm text-muted-foreground underline"
          >
            Gestionar categorías
          </Link>
        </div>
        {canEdit && (
          <Button
            nativeButton={false}
            render={<Link href={`/${restaurant.slug}/menu/products/new`} />}
          >
            Nuevo producto
          </Button>
        )}
      </div>

      {loading ? (
        <p className="text-muted-foreground">Cargando...</p>
      ) : products.length === 0 ? (
        <p className="text-muted-foreground">
          Todavía no hay productos. Crea el primero para armar tu menú.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {products.map((product) => (
            <Card key={product.id}>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-base">
                  {product.name}{" "}
                  {product.menu_categories && (
                    <span className="text-xs font-normal text-muted-foreground">
                      · {product.menu_categories.name}
                    </span>
                  )}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant={product.is_available ? "default" : "secondary"}>
                    {product.is_available ? "Disponible" : "No disponible"}
                  </Badge>
                  {canEdit && (
                    <>
                      <Button variant="outline" size="sm" onClick={() => toggleAvailability(product)}>
                        {product.is_available ? "Desactivar" : "Activar"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={<Link href={`/${restaurant.slug}/menu/products/${product.id}`} />}
                      >
                        Editar
                      </Button>
                    </>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{product.description}</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(product.price, restaurant.currency)}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
