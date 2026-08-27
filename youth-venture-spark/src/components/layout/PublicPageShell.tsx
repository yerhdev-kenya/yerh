import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function PublicPageShell({ children, hero }: { children: ReactNode; hero?: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {hero}
      {children}
      <Footer />
    </div>
  );
}
