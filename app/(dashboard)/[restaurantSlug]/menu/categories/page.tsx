"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { mapSupabaseError } from "@/lib/utils/errors";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import type { Database } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

export default function CategoriesPage() {
  const { restaurant, role } = useRestaurantMembership();
  const canEdit = role === "owner" || role === "manager";

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadCategories() {
    const supabase = createClient();
    const { data } = await supabase
      .from("menu_categories")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order", { ascending: true });
    setCategories(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurant.id]);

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
        <p className="text-muted-foreground">Cargando...</p>
      ) : categories.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay categorías.</p>
      ) : (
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
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => toggleActive(category)}>
                      {category.is_active ? "Desactivar" : "Activar"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => openEdit(category)}>
                      Editar
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(category)}>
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
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
