"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { mapSupabaseError } from "@/lib/utils/errors";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import type { Database } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/ui/form-error";
import { Skeleton } from "@/components/ui/skeleton";
import { PaginationControls } from "@/components/ui/pagination-controls";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Category = Database["public"]["Tables"]["menu_categories"]["Row"];

const PAGE_SIZE = 25;

export default function CategoriesPage() {
  const { restaurant, role } = useRestaurantMembership();
  const canEdit = role === "owner" || role === "manager";

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadCategories(pageNum = page) {
    setLoading(true);
    const from = pageNum * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const supabase = createClient();
    const { data, count } = await supabase
      .from("menu_categories")
      .select("*", { count: "exact" })
      .eq("restaurant_id", restaurant.id)
      .order("sort_order", { ascending: true })
      .range(from, to);
    setCategories(data ?? []);
    setTotalCount(count ?? 0);
    setLoading(false);
  }

  useEffect(() => {
    loadCategories(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurant.id, page]);

  function openNew() {
    setEditing("new");
    setName("");
    setDescription("");
    setError(null);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setName(category.name);
    setDescription(category.description ?? "");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const supabase = createClient();

    const result =
      editing === "new"
        ? await supabase
            .from("menu_categories")
            .insert({ restaurant_id: restaurant.id, name, description: description || null })
        : await supabase
            .from("menu_categories")
            .update({ name, description: description || null })
            .eq("id", editing!.id);

    setSubmitting(false);

    if (result.error) {
      setError(mapSupabaseError(result.error));
      return;
    }

    setEditing(null);
    loadCategories();
  }

  async function handleDelete(category: Category) {
    const supabase = createClient();
    await supabase.from("menu_categories").delete().eq("id", category.id);
    loadCategories();
  }

  async function toggleActive(category: Category) {
    const supabase = createClient();
    await supabase
      .from("menu_categories")
      .update({ is_active: !category.is_active })
      .eq("id", category.id);
    loadCategories();
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Categorías</h1>
          <Link href={`/${restaurant.slug}/menu`} className="text-sm text-muted-foreground underline">
            Volver al menú
          </Link>
        </div>
        {canEdit && <Button onClick={openNew}>Nueva categoría</Button>}
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-8 text-center">
          <FolderPlus className="size-10 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="font-medium">Todavía no hay categorías</p>
            <p className="text-sm text-muted-foreground">
              Organiza tu menú creando la primera categoría.
            </p>
          </div>
          {canEdit && <Button onClick={openNew}>Crear categoría</Button>}
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {categories.map((category) => (
              <Card key={category.id}>
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-base">
                    {category.name}
                    {!category.is_active && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        (inactiva)
                      </span>
                    )}
                  </CardTitle>
                  {canEdit && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        className="min-h-11"
                        onClick={() => toggleActive(category)}
                      >
                        {category.is_active ? "Desactivar" : "Activar"}
                      </Button>
                      <Button
                        variant="outline"
                        className="min-h-11"
                        onClick={() => openEdit(category)}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="destructive"
                        className="min-h-11"
                        onClick={() => handleDelete(category)}
                      >
                        Eliminar
                      </Button>
                    </div>
                  )}
                </CardHeader>
                {category.description && (
                  <CardContent className="text-sm text-muted-foreground">
                    {category.description}
                  </CardContent>
                )}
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

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Nueva categoría" : "Editar categoría"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cat-name">Nombre</Label>
              <Input id="cat-name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cat-desc">Descripción</Label>
              <Textarea
                id="cat-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            {error ? <FormError message={error} /> : null}
            <Button type="submit" className="min-h-11" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
