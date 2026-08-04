import type { Database } from "@/lib/types/database";

type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"];

export function MenuHeader({ restaurant }: { restaurant: Restaurant }) {
  return (
    <div className="flex flex-col gap-3 border-b pb-4">
      {restaurant.cover_url ? (
        <div className="aspect-[3/1] w-full overflow-hidden rounded-lg bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={restaurant.cover_url}
            alt=""
            className="size-full object-cover"
            role="presentation"
          />
        </div>
      ) : null}
      <div className="flex items-center gap-3">
        {restaurant.logo_url ? (
          <div className="aspect-square size-14 shrink-0 overflow-hidden rounded-full bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={restaurant.logo_url}
              alt={`Logo de ${restaurant.name}`}
              className="size-full object-cover"
            />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold">{restaurant.name}</h1>
          {restaurant.description ? (
            <p className="text-sm text-muted-foreground">{restaurant.description}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
