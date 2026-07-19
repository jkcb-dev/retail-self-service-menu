import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CreateRestaurantDialog } from "@/components/dashboard/CreateRestaurantDialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: memberships } = await supabase
    .from("restaurant_members")
    .select("role, restaurants(*)")
    .eq("user_id", user.id);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mis restaurantes</h1>
        <CreateRestaurantDialog />
      </div>

      {!memberships || memberships.length === 0 ? (
        <p className="text-muted-foreground">
          Todavía no perteneces a ningún restaurante. Crea uno para empezar.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {memberships.map((m) => {
            const restaurant = m.restaurants;
            if (!restaurant) return null;
            return (
              <Link key={restaurant.id} href={`/${restaurant.slug}/menu`}>
                <Card className="transition-colors hover:bg-muted/50">
                  <CardHeader>
                    <CardTitle>{restaurant.name}</CardTitle>
                    <CardDescription>
                      /r/{restaurant.slug} · {m.role}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {restaurant.country} · {restaurant.currency}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
