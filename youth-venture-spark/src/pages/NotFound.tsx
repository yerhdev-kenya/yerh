import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 text-center">
      <div>
        <div className="font-display text-7xl font-bold text-navy">404</div>
        <p className="mt-2 text-muted-foreground">This page hasn't been built yet.</p>
        <Link to="/" className="mt-6 inline-block">
          <Button className="bg-navy text-navy-foreground hover:bg-navy/90">Back home</Button>
        </Link>
      </div>
    </div>
  );
}
