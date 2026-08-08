"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { mapSupabaseError } from "@/lib/utils/errors";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import type { Database } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ui/image-upload";
import { FormError } from "@/components/ui/form-error";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Category = Database["public"]["Tables"]["menu_categories"]["Row"];

const NO_CATEGORY = "__none__";

export default function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const { restaurant } = useRestaurantMembership();

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState<string>(NO_CATEGORY);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      const { data: cats } = await supabase
        .from("menu_categories")
        .select("*")
        .eq("restaurant_id", restaurant.id)
        .order("sort_order", { ascending: true });
      setCategories(cats ?? []);

      if (!isNew) {
        const { data: product } = await supabase
          .from("products")
          .select("*")
          .eq("id", id)
          .maybeSingle();
        if (product) {
          setName(product.name);
          setDescription(product.description ?? "");
          setPrice(String(product.price));
          setCategoryId(product.category_id ?? NO_CATEGORY);
          setImageUrl(product.image_url ?? "");
        }
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, restaurant.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const payload = {
      name,
      description: description || null,
      price: Number(price),
      category_id: categoryId === NO_CATEGORY ? null : categoryId,
      image_url: imageUrl || null,
    };

    const result = isNew
      ? await supabase.from("products").insert({ ...payload, restaurant_id: restaurant.id })
      : await supabase.from("products").update(payload).eq("id", id);

    setSubmitting(false);

    if (result.error) {
      setError(mapSupabaseError(result.error));
      return;
    }

    router.push(`/${restaurant.slug}/menu`);
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-lg flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {isNew ? "Nuevo producto" : "Editar producto"}
        </h1>
        <Link href={`/${restaurant.slug}/menu`} className="text-sm text-muted-foreground underline">
          Volver al menú
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-name">Nombre</Label>
          <Input id="p-name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-desc">Descripción</Label>
          <Textarea id="p-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-price">Precio</Label>
          <Input
            id="p-price"
            type="number"
            min="0"
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-category">Categoría</Label>
          <Select value={categoryId} onValueChange={(value) => value && setCategoryId(value)}>
            <SelectTrigger id="p-category">
              <SelectValue>
                {(value: string) =>
                  value === NO_CATEGORY
                    ? "Sin categoría"
                    : categories.find((c) => c.id === value)?.name ?? "Sin categoría"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_CATEGORY}>Sin categoría</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ImageUpload
          id="p-image"
          label="Imagen del producto"
          bucket="product-images"
          restaurantId={restaurant.id}
          value={imageUrl}
          onChange={setImageUrl}
        />
        {error ? <FormError message={error} /> : null}
        <Button type="submit" className="min-h-11" disabled={submitting}>
          {submitting ? "Guardando..." : "Guardar"}
        </Button>
      </form>
    </div>
  );
}
