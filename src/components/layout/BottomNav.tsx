import { Home, Map, Sparkles, Ticket, User, LogIn, type LucideIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { prefetchExploreData, prefetchFeedData } from "@/lib/queries";
import { useAuth } from "@/contexts/AuthContext";

type NavItem = {
  to: string;
  icon: LucideIcon;
  label: string;
  center?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { to: "/", icon: Home, label: "Feed" },
  { to: "/map", icon: Map, label: "Explorar" },
  { to: "/map/para-voce", icon: Sparkles, label: "Para você", center: true },
  { to: "/coupons", icon: Ticket, label: "Cupons" },
  { to: "/profile", icon: User, label: "Perfil" },
];

const GUEST_ITEM: NavItem = {
  to: "/auth/login?redirect=/profile",
  icon: LogIn,
  label: "Entrar",
};

export function BottomNav() {
  const location = useLocation();
  const qc = useQueryClient();
  const { user } = useAuth();

  const items = user
    ? NAV_ITEMS
    : [...NAV_ITEMS.slice(0, 4), GUEST_ITEM];

  // Only the item with the longest matching prefix is active, so "Para você"
  // (/map/para-voce) wins over "Explorar" (/map).
  const pathOf = (item: NavItem) => item.to.split("?")[0];
  const matches = (item: NavItem) => {
    const path = pathOf(item);
    return path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
  };
  const activeIndex = items.reduce(
    (best, item, index) =>
      matches(item) && (best === -1 || pathOf(item).length > pathOf(items[best]).length)
        ? index
        : best,
    -1
  );

  // Warm the cache the moment the user shows intent to navigate
  const handlePrefetch = (to: string) => {
    if (to === "/map") prefetchExploreData(qc);
    else if (to === "/") prefetchFeedData(qc);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border pb-[env(safe-area-inset-bottom)]"
      aria-label="Navegação principal"
    >
      <div className="max-w-2xl mx-auto flex justify-around items-center h-16">
        {items.map(({ to, icon: Icon, label, center }, index) => {
          const active = index === activeIndex;
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              onPointerEnter={() => handlePrefetch(to)}
              onTouchStart={() => handlePrefetch(to)}
              onFocus={() => handlePrefetch(to)}
              className={cn(
                "flex flex-col items-center gap-1 min-w-[48px] min-h-[48px] justify-center",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              {center ? (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-full bg-gradient-primary shadow-lg -mt-5 transition-all",
                      active ? "scale-105 shadow-primary/30" : "opacity-85"
                    )}
                  >
                    <Icon className="h-5 w-5 text-primary-foreground" />
                  </span>
                  <span className={cn("text-xs", active ? "font-semibold" : "font-medium")}>
                    {label}
                  </span>
                </>
              ) : (
                <>
                  <Icon className={cn("h-6 w-6 transition-colors", active && "stroke-[2.5]")} />
                  <span className={cn("text-xs mt-0.5", active ? "font-semibold" : "font-medium")}>
                    {label}
                  </span>
                </>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
