"use client";

import { createContext, useContext } from "react";
import type { Database } from "@/lib/types/database";

type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"];
type MemberRole = Database["public"]["Enums"]["member_role"];

export type RestaurantMembership = {
  restaurant: Restaurant;
  role: MemberRole;
};

const RestaurantMembershipContext = createContext<RestaurantMembership | null>(null);

export function RestaurantMembershipProvider({
  value,
  children,
}: {
  value: RestaurantMembership;
  children: React.ReactNode;
}) {
  return (
    <RestaurantMembershipContext.Provider value={value}>
      {children}
    </RestaurantMembershipContext.Provider>
  );
}

export function useOptionalRestaurantMembership(): RestaurantMembership | null {
  return useContext(RestaurantMembershipContext);
}

export function useRestaurantMembership(): RestaurantMembership {
  const ctx = useOptionalRestaurantMembership();
  if (!ctx) {
    throw new Error(
      "useRestaurantMembership must be used within a [restaurantSlug] layout tree"
    );
  }
  return ctx;
}
