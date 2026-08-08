"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Menu,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { ThemeToggle } from "@/components/dashboard/ThemeToggle";
import { useOptionalRestaurantMembership } from "@/components/dashboard/RestaurantMembershipProvider";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  ownerOnly?: boolean;
};

function extractRestaurantSlug(pathname: string): string | null {
  const match = pathname.match(/^\/([^/]+)\/(?:menu|orders|settings)/);
  return match?.[1] ?? null;
}

function SidebarNavLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: NavItem & { active: boolean; onNavigate?: () => void }) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      size="sm"
      className={cn(
        "min-h-11 w-full justify-start gap-2",
        active && "font-medium"
      )}
      nativeButton={false}
      render={
        <Link href={href} onClick={onNavigate}>
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          {label}
        </Link>
      }
    />
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const membership = useOptionalRestaurantMembership();
  const slug = membership?.restaurant.slug ?? extractRestaurantSlug(pathname);
  const role = membership?.role;
  const restaurantName = membership?.restaurant.name;

  const restaurantNav: NavItem[] = slug
    ? [
        { href: `/${slug}/menu`, label: "Menú", icon: Menu },
        { href: `/${slug}/orders`, label: "Órdenes", icon: ShoppingBag },
        { href: `/${slug}/settings`, label: "Configuración", icon: Settings },
        {
          href: `/${slug}/settings/members`,
          label: "Miembros",
          icon: Users,
          ownerOnly: true,
        },
      ]
    : [];

  const visibleRestaurantNav = restaurantNav.filter(
    (item) => !item.ownerOnly || role === "owner"
  );

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-sidebar-border px-4 py-4">
        <Link
          href="/dashboard"
          className="font-heading text-lg font-semibold tracking-tight text-sidebar-foreground"
          onClick={onNavigate}
        >
          Menu Platform
        </Link>
        {slug && restaurantName && (
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {restaurantName}
          </p>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Navegación principal">
        <SidebarNavLink
          href="/dashboard"
          label="Mis restaurantes"
          icon={LayoutDashboard}
          active={pathname === "/dashboard"}
          onNavigate={onNavigate}
        />

        {slug && visibleRestaurantNav.length > 0 && (
          <>
            <div className="my-2 px-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Restaurante
              </p>
            </div>
            {visibleRestaurantNav.map((item) => (
              <SidebarNavLink
                key={item.href}
                {...item}
                active={
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                }
                onNavigate={onNavigate}
              />
            ))}
          </>
        )}
      </nav>

      <div className="mt-auto flex items-center gap-2 border-t border-sidebar-border p-3">
        <ThemeToggle />
        <div className="min-w-0 flex-1">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <div className="flex items-center gap-2 border-b border-border px-4 py-3 md:hidden">
        <Button
          variant="outline"
          size="icon"
          className="min-h-11 min-w-11"
          aria-expanded={mobileOpen}
          aria-controls="dashboard-mobile-nav"
          aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Menu className="size-4" aria-hidden="true" />
          )}
        </Button>
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ variant: "link" }), "px-0 font-semibold")}
        >
          Menu Platform
        </Link>
      </div>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          aria-label="Cerrar menú"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="dashboard-mobile-nav"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-lg transition-transform duration-200 md:static md:z-auto md:w-64 md:translate-x-0 md:shadow-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </aside>
    </>
  );
}
