import type { Database } from "@/lib/types/database";

type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"];

export function MenuHeader({ restaurant }: { restaurant: Restaurant }) {
  return (
    <div className="flex flex-col gap-1 border-b pb-4">
      <h1 className="text-2xl font-semibold">{restaurant.name}</h1>
      {restaurant.description && (
        <p className="text-sm text-muted-foreground">{restaurant.description}</p>
      )}
    </div>
  );
}
