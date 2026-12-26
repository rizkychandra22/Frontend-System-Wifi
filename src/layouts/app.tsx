import { useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./sidebar";
import { Header } from "./header";
import { ThemeProvider } from "@/components/common/tema-ui";
import { getUserData, isAuthenticated } from "@/lib/auth-utils";
import { useSessionTimeout } from "@/components/auth/session-timeout-tracker";
import { MobileMenu } from "./mobile-menu";

export function AppLayout() {
  useSessionTimeout();
  const isCustomer = getUserData()?.role?.toLowerCase() === "customer";
  const [isMobileViewport, setIsMobileViewport] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isCustomer) return;

    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateViewport = () => setIsMobileViewport(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, [isCustomer]);

  useEffect(() => {
    if (!isCustomer || !isMobileViewport) return;

    document.documentElement.classList.add("no-scrollbar");
    document.body.classList.add("no-scrollbar");

    return () => {
      document.documentElement.classList.remove("no-scrollbar");
      document.body.classList.remove("no-scrollbar");
    };
  }, [isCustomer, isMobileViewport]);

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (isCustomer && isMobileViewport === null) {
    return (
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <div className="min-h-dvh bg-background" aria-busy="true" />
      </ThemeProvider>
    );
  }

  if (isCustomer && isMobileViewport) {
    return (
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <div className="mobile-shell flex min-h-dvh flex-col bg-background text-foreground">
          <Header isMobileCustomer />
          <main
            className="min-h-0 flex-1 px-4 pt-5"
            style={{ paddingBottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}
          >
            <Outlet />
          </main>
          <MobileMenu />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-card dark:bg-background p-4 md:p-6 lg:p-8">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ThemeProvider>
  );
}
