// Frozen after Phase 0 — do not add routes or imports here. New routes go
// in publicRoutes.tsx, learningRoutes.tsx (Andrew), or platformRoutes.tsx
// (Stephen), whichever owns the page; this file only composes them.
import { useEffect, useState } from "react";
import { BrowserRouter, useLocation, useRoutes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAutoClearNotifications } from "@/hooks/useNotifications";
import { AuthProvider } from "@/app/auth-context";
import { AccessibilityProvider } from "@/app/AccessibilityContext";
import { AccessibilityWidget } from "@/components/layout/AccessibilityWidget";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ScrollRevealProvider } from "@/components/shared/ScrollRevealProvider";
import { ScrollToTopButton } from "@/components/yerh/ScrollToTopButton";
import { Toaster } from "@/components/ui/sonner";
import { publicRoutes } from "@/app/routes/publicRoutes";
import { learningRoutes } from "@/app/routes/learningRoutes";
import { platformRoutes } from "@/app/routes/platformRoutes";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const allRoutes = [...learningRoutes, ...platformRoutes, ...publicRoutes];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  useAutoClearNotifications();
  const element = useRoutes(allRoutes);
  return (
    <>
      <ScrollToTop />
      <ScrollToTopButton />
      <AccessibilityWidget />
      {element}
    </>
  );
}

export function YerhApp() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-10 animate-pulse rounded-full bg-gold" />
      </div>
    );
  }
  return (
    <QueryClientProvider client={queryClient}>
      <AccessibilityProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster richColors position="bottom-right" />
            <BrowserRouter>
              <ScrollRevealProvider />
              <AppRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </QueryClientProvider>
  );
}
