import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PRODUCTS, MARKET_CATEGORIES } from "@/app/mock-data";
import { Search, Star, Plus } from "lucide-react";

export default function Marketplace() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const filtered = PRODUCTS.filter(
    (p) =>
      p.status === "Live" &&
      (cat === "All" || p.category === cat) &&
      p.name.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell
      title="Marketplace"
      subtitle="Discover products built by young African innovators."
      actions={
        <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
          <Plus className="size-4" /> List a product
        </Button>
      }
    >
      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...MARKET_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                cat === c
                  ? "border-gold bg-gold/15 text-navy"
                  : "border-border text-muted-foreground hover:border-navy/30"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => (
          <Link
            to={`/marketplace/${p.id}`}
            key={p.id}
            className="card-soft block overflow-hidden transition hover:shadow-elevated"
          >
            <div className={`aspect-square bg-gradient-to-br ${p.imageGradient}`} />
            <div className="p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gold font-semibold uppercase tracking-widest">
                  {p.category}
                </span>
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Star className="size-3.5 fill-gold text-gold" /> {p.rating}
                </span>
              </div>
              <div className="mt-1 font-display font-semibold text-navy">{p.name}</div>
              <div className="mt-2 text-xs text-muted-foreground">by {p.seller}</div>
              <div className="mt-3 font-display text-lg font-bold text-navy">
                KES {p.price.toLocaleString()}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
