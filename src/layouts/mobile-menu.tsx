import { NavLink } from "react-router-dom";
import { Home, ReceiptText, Router, UserRound } from "lucide-react";
import { getUserData } from "@/lib/auth-utils";
import { cn } from "@/lib/utils";

type MobileMenuItem = {
  label: string;
  to: string;
  icon: typeof Home;
  end?: boolean;
};

const menuByRole: Record<string, MobileMenuItem[]> = {
  customer: [
    { label: "Beranda", to: "/dashboard", icon: Home, end: true },
    { label: "Layanan", to: "/subscriptions", icon: Router },
    { label: "Pembayaran", to: "/billing-history", icon: ReceiptText },
    { label: "Akun", to: "/account", icon: UserRound },
  ],
};

export function MobileMenu() {
  const role = getUserData()?.role?.toLowerCase() ?? "";
  const items = menuByRole[role] ?? [];

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-card/95 px-2 pt-2 shadow-[0_-8px_24px_-20px_rgba(15,23,42,0.45)] backdrop-blur supports-[backdrop-filter]:bg-card/85"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0.5rem)" }}
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1">
        {items.map(({ label, to, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    aria-hidden="true"
                    className={cn("h-5 w-5", isActive && "stroke-[2.4]")}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
