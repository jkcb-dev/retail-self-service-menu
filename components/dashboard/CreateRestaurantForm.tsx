"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { mapSupabaseError } from "@/lib/utils/errors";
import { slugify } from "@/lib/utils/slug";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ui/form-error";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const COUNTRY_OPTIONS = [
  { code: "MX", label: "México", currency: "MXN" },
  { code: "US", label: "Estados Unidos", currency: "USD" },
  { code: "ES", label: "España", currency: "EUR" },
  { code: "AR", label: "Argentina", currency: "ARS" },
  { code: "CO", label: "Colombia", currency: "COP" },
];

export function CreateRestaurantForm({ onCreated }: { onCreated?: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [countryCode, setCountryCode] = useState(COUNTRY_OPTIONS[0].code);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const country = COUNTRY_OPTIONS.find((c) => c.code === countryCode)!;
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("create_restaurant_with_owner", {
      p_name: name,
      p_slug: slug,
      p_country: country.code,
      p_currency: country.currency,
      p_timezone: "UTC",
      p_description: undefined,
    });

    setSubmitting(false);

    if (rpcError) {
      setError(mapSupabaseError(rpcError));
      return;
    }

    onCreated?.();
    router.push(`/${data.slug}/menu`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nombre del restaurante</Label>
        <Input
          id="name"
          required
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="slug">Slug (URL pública: /r/{slug || "..."})</Label>
        <Input
          id="slug"
          required
          value={slug}
          onChange={(e) => {
            setSlugEdited(true);
            setSlug(e.target.value);
          }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="country">País</Label>
        <Select
          value={countryCode}
          onValueChange={(value) => value && setCountryCode(value)}
        >
          <SelectTrigger id="country">
            <SelectValue>
              {(value: string) => {
                const c = COUNTRY_OPTIONS.find((c) => c.code === value);
                return c ? `${c.label} (${c.currency})` : "";
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {COUNTRY_OPTIONS.map((c) => (
              <SelectItem key={c.code} value={c.code}>
                {c.label} ({c.currency})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {error ? <FormError message={error} /> : null}
      <Button type="submit" className="min-h-11" disabled={submitting}>
        {submitting ? "Creando..." : "Crear restaurante"}
      </Button>
    </form>
  );
}
