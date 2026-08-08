"use client";

import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ui/form-error";
import { cn } from "@/lib/utils";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

type ImageUploadProps = {
  bucket: "restaurant-assets" | "product-images";
  restaurantId: string;
  value: string;
  onChange: (url: string) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
};

export function ImageUpload({
  bucket,
  restaurantId,
  value,
  onChange,
  label = "Imagen",
  id = "image-upload",
  disabled = false,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(file: File) {
    setError(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Solo se permiten imágenes PNG, JPEG o WebP.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError("La imagen no puede superar 5 MB.");
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeExt = ["png", "jpeg", "jpg", "webp"].includes(ext) ? ext : "jpg";
    const filename = `${Date.now()}.${safeExt === "jpeg" ? "jpg" : safeExt}`;
    const path = `${restaurantId}/${filename}`;

    setUploading(true);
    const supabase = createClient();
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: true });

    if (uploadError) {
      setUploading(false);
      setError("No se pudo subir la imagen. Intenta de nuevo.");
      return;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    onChange(data.publicUrl);
    setUploading(false);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void handleFileSelect(file);
    e.target.value = "";
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>

      {value ? (
        <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-lg border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="size-full object-cover"
          />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={disabled || uploading}
          onChange={handleInputChange}
        />
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Subiendo...
            </>
          ) : value ? (
            "Cambiar imagen"
          ) : (
            "Subir imagen"
          )}
        </Button>
        {value ? (
          <Button
            type="button"
            variant="ghost"
            className="min-h-11"
            disabled={disabled || uploading}
            onClick={() => onChange("")}
          >
            Quitar
          </Button>
        ) : null}
      </div>

      {error ? <FormError message={error} /> : null}
      <p className={cn("text-xs text-muted-foreground", uploading && "opacity-70")}>
        PNG, JPEG o WebP. Máximo 5 MB.
      </p>
    </div>
  );
}
