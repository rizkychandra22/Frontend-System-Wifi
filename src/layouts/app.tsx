import { useEffect, useState, type ReactNode } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { Smartphone } from "lucide-react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./sidebar";
import { Header } from "./header";
import { ThemeProvider } from "@/components/common/tema-ui";
import { getUserData, isAuthenticated } from "@/lib/auth-utils";
import { useSessionTimeout } from "@/components/auth/session-timeout-tracker";
import { MobileMenu } from "./mobile-menu";

function AppBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate min-h-dvh w-full overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-[10%] -top-[20%] h-1/2 w-1/2 rounded-full bg-indigo-400/10 blur-[100px]" />
        <div className="absolute -right-[10%] top-[60%] h-[60%] w-2/5 rounded-full bg-cyan-400/10 blur-[100px]" />
      </div>
      <div className="relative z-10 min-h-dvh">{children}</div>
    </div>
  );
}

function CustomerDesktopMessage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6 text-foreground">
      <section className="w-full max-w-sm rounded-2xl border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Smartphone className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold">Netverse</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Aplikasi mobile tersedia untuk digunakan melalui ponsel. Buka Netverse dari ponsel Anda
          untuk melanjutkan.
        </p>
      </section>
    </main>
  );
}

export function AppLayout() {
  useSessionTimeout();
  const isCustomer = getUserData()?.role?.toLowerCase() === "customer";
  const [isMobileViewport, setIsMobileViewport] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isCustomer) return;

    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateViewport = () => setIsMobileViewport(mediaQuery.matches);
    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  if (isCustomer) {
    return (
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <AppBackdrop>
          {isMobileViewport === null ? (
            <div className="min-h-dvh" aria-busy="true" />
          ) : !isMobileViewport ? (
            <CustomerDesktopMessage />
          ) : (
            <div className="mobile-shell flex min-h-dvh flex-col text-foreground">
              <Header />
              <main
                className="min-h-0 flex-1 px-4 pt-5"
                style={{ paddingBottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}
              >
                <Outlet />
              </main>
              <MobileMenu />
            </div>
          )}
        </AppBackdrop>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <AppBackdrop>
        <SidebarProvider className="bg-transparent">
          <AppSidebar />
          <SidebarInset className="flex flex-col flex-1 min-w-0 overflow-hidden bg-transparent">
            <Header />
            <main className="flex-1 overflow-y-auto bg-transparent p-4 md:p-6 lg:p-8">
              <Outlet />
            </main>
          </SidebarInset>
        </SidebarProvider>
      </AppBackdrop>
    </ThemeProvider>
  );
}
