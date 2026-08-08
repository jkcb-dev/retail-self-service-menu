"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { mapSupabaseError } from "@/lib/utils/errors";
import { useRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ui/image-upload";
import { FormError } from "@/components/ui/form-error";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TIMEZONES = [
  "America/Mexico_City",
  "America/Bogota",
  "America/Lima",
  "America/Argentina/Buenos_Aires",
  "America/Santiago",
  "America/New_York",
  "UTC",
];

export default function RestaurantSettingsPage() {
  const { restaurant, role } = useRestaurantMembership();
  const canEdit = role === "owner" || role === "manager";

  const [name, setName] = useState(restaurant.name);
  const [description, setDescription] = useState(restaurant.description ?? "");
  const [logoUrl, setLogoUrl] = useState(restaurant.logo_url ?? "");
  const [coverUrl, setCoverUrl] = useState(restaurant.cover_url ?? "");
  const [timezone, setTimezone] = useState(restaurant.timezone);
  const [isActive, setIsActive] = useState(restaurant.is_active);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setName(restaurant.name);
    setDescription(restaurant.description ?? "");
    setLogoUrl(restaurant.logo_url ?? "");
    setCoverUrl(restaurant.cover_url ?? "");
    setTimezone(restaurant.timezone);
    setIsActive(restaurant.is_active);
  }, [restaurant]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setError(null);
    setSaved(false);
    setSubmitting(true);

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("restaurants")
      .update({
        name: name.trim(),
        description: description.trim() || null,
        logo_url: logoUrl.trim() || null,
        cover_url: coverUrl.trim() || null,
        timezone,
        is_active: isActive,
      })
      .eq("id", restaurant.id);

    setSubmitting(false);
    if (updateError) {
      setError(mapSupabaseError(updateError));
      return;
    }
    setSaved(true);
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Configuración</h1>
        <p className="text-sm text-muted-foreground">
          Edita la información pública del restaurante.
        </p>
        <div className="mt-2 flex gap-3 text-sm">
          <span className="font-medium">Info</span>
          {role === "owner" && (
            <Link
              href={`/${restaurant.slug}/settings/members`}
              className="text-muted-foreground underline"
            >
              Miembros
            </Link>
          )}
        </div>
      </div>

      {!canEdit ? (
        <p className="text-sm text-muted-foreground">
          Solo owner o manager pueden editar esta información.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="slug">Slug (URL pública)</Label>
            <Input id="slug" value={restaurant.slug} disabled readOnly />
            <p className="text-xs text-muted-foreground">
              No se puede cambiar la URL pública una vez creada.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <ImageUpload
            id="logo_url"
            label="Logo"
            bucket="restaurant-assets"
            restaurantId={restaurant.id}
            value={logoUrl}
            onChange={setLogoUrl}
          />

          <ImageUpload
            id="cover_url"
            label="Imagen de portada"
            bucket="restaurant-assets"
            restaurantId={restaurant.id}
            value={coverUrl}
            onChange={setCoverUrl}
          />

          <div className="flex flex-col gap-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Select
              value={timezone}
              onValueChange={(value) => value && setTimezone(value)}
            >
              <SelectTrigger id="timezone" className="w-full">
                <SelectValue>
                  {(value: string) => value}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz} value={tz}>
                    {tz}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <Label>País / Moneda</Label>
            <p className="text-sm text-muted-foreground">
              {restaurant.country} / {restaurant.currency} (solo lectura)
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4"
            />
            Restaurante activo (visible en el menú público)
          </label>

          {error ? <FormError message={error} /> : null}
          {saved ? (
            <p className="text-sm text-muted-foreground">Cambios guardados.</p>
          ) : null}

          <Button type="submit" className="min-h-11" disabled={submitting}>
            {submitting ? "Guardando..." : "Guardar"}
          </Button>
        </form>
      )}
    </div>
  );
}
