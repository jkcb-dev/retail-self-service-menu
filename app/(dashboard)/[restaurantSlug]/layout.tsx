import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RestaurantMembershipProvider } from "@/components/dashboard/RestaurantMembershipProvider";

export default async function RestaurantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ restaurantSlug: string }>;
}) {
  const { restaurantSlug } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Esta consulta es una verificación de RLS real (no solo UX): si el usuario no es
  // miembro, RLS ya filtra la fila y esto devuelve null — el redirect de abajo evita
  // mostrar una pantalla rota, pero la protección real ya ocurrió en la base de datos.
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", restaurantSlug)
    .maybeSingle();

  if (!restaurant) {
    redirect("/dashboard");
  }

  const { data: membership } = await supabase
    .from("restaurant_members")
    .select("role")
    .eq("restaurant_id", restaurant.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    redirect("/dashboard");
  }

  return (
    <RestaurantMembershipProvider value={{ restaurant, role: membership.role }}>
      {children}
    </RestaurantMembershipProvider>
  );
}
