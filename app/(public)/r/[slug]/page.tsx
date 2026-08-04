import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { MenuHeader } from "@/components/public/MenuHeader";
import { ProductCard } from "@/components/public/ProductCard";
import type { Database } from "@/lib/types/database";

type Product = Database["public"]["Tables"]["products"]["Row"];
type Category = Database["public"]["Tables"]["menu_categories"]["Row"];

export default async function PublicMenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!restaurant) {
    notFound();
  }

  const { data: categories } = await supabase
    .from("menu_categories")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .eq("is_available", true)
    .order("sort_order", { ascending: true });

  const categoryList: Category[] = categories ?? [];
  const productList: Product[] = products ?? [];
  const uncategorized = productList.filter((p) => !p.category_id);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
      <MenuHeader restaurant={restaurant} />

      <div className="flex justify-end">
        <Link
          href={`/r/${slug}/order`}
          className="inline-flex min-h-11 items-center text-sm underline"
        >
          Ver carrito / hacer pedido
        </Link>
      </div>

      {productList.length === 0 ? (
        <p className="text-muted-foreground">Este restaurante todavía no tiene productos disponibles.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {categoryList.map((category) => {
            const items = productList.filter((p) => p.category_id === category.id);
            if (items.length === 0) return null;
            return (
              <section key={category.id} className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold">{category.name}</h2>
                {items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    restaurantSlug={slug}
                    currency={restaurant.currency}
                  />
                ))}
              </section>
            );
          })}

          {uncategorized.length > 0 && (
            <section className="flex flex-col gap-3">
              {categoryList.length > 0 && <h2 className="text-lg font-semibold">Otros</h2>}
              {uncategorized.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  restaurantSlug={slug}
                  currency={restaurant.currency}
                />
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
