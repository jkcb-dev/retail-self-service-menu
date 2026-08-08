"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PackagePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils/currency";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import type { Database } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PaginationControls } from "@/components/ui/pagination-controls";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Product = Database["public"]["Tables"]["products"]["Row"] & {
  menu_categories: { name: string } | null;
};

const PAGE_SIZE = 25;

export default function MenuPage() {
  const { restaurant, role } = useRestaurantMembership();
  const canEdit = role === "owner" || role === "manager";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  async function loadProducts(pageNum = page) {
    setLoading(true);
    const from = pageNum * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const supabase = createClient();
    const { data, count } = await supabase
      .from("products")
      .select("*, menu_categories(name)", { count: "exact" })
      .eq("restaurant_id", restaurant.id)
      .order("sort_order", { ascending: true })
      .range(from, to);
    setProducts((data as Product[]) ?? []);
    setTotalCount(count ?? 0);
    setLoading(false);
  }

  useEffect(() => {
    loadProducts(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurant.id, page]);

  async function toggleAvailability(product: Product) {
    const supabase = createClient();
    await supabase
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", product.id);
    loadProducts();
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Menú — {restaurant.name}</h1>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/${restaurant.slug}/menu/categories`}
              className="text-sm text-muted-foreground underline"
            >
              Gestionar categorías
            </Link>
            {(role === "owner" || role === "manager") && (
              <Link
                href={`/${restaurant.slug}/settings`}
                className="text-sm text-muted-foreground underline"
              >
                Configuración
              </Link>
            )}
            {role === "owner" && (
              <Link
                href={`/${restaurant.slug}/settings/members`}
                className="text-sm text-muted-foreground underline"
              >
                Miembros
              </Link>
            )}
          </div>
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
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-8 text-center">
          <PackagePlus className="size-10 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="font-medium">Todavía no hay productos</p>
            <p className="text-sm text-muted-foreground">
              Crea el primero para armar tu menú.
            </p>
          </div>
          {canEdit && (
            <Button
              nativeButton={false}
              render={<Link href={`/${restaurant.slug}/menu/products/new`} />}
            >
              Crear producto
            </Button>
          )}
        </div>
      ) : (
        <>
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
                        <Button
                          variant="outline"
                          className="min-h-11"
                          onClick={() => toggleAvailability(product)}
                        >
                          {product.is_available ? "Desactivar" : "Activar"}
                        </Button>
                        <Button
                          variant="outline"
                          className="min-h-11"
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
          <PaginationControls
            page={page}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
