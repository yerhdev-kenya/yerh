import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/app/mock-data";
import { ArrowLeft, Star, ShieldCheck, Truck, MessageCircle } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const p = PRODUCTS.find((x) => x.id === id) ?? PRODUCTS[0];

  return (
    <AppShell
      title={p.name}
      subtitle={`Sold by ${p.seller}`}
      actions={
        <Link to="/marketplace">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> Back
          </Button>
        </Link>
      }
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card-soft overflow-hidden">
          <div className={`aspect-square bg-gradient-to-br ${p.imageGradient}`} />
        </div>
        <div>
          <Pill tone="gold">{p.category}</Pill>
          <h1 className="mt-3 font-display text-3xl font-bold text-navy">{p.name}</h1>
          <div className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground">
            <Star className="size-4 fill-gold text-gold" /> {p.rating} · 124 reviews
          </div>
          <div className="mt-6 font-display text-4xl font-bold text-navy">
            KES {p.price.toLocaleString()}
          </div>
          <p className="mt-4 text-muted-foreground">{p.description}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" className="bg-navy text-navy-foreground hover:bg-navy/90">
              Contact seller
            </Button>
            <Button size="lg" variant="outline">
              <MessageCircle className="size-4" /> Message
            </Button>
          </div>

          <div className="mt-8 grid gap-3 text-sm">
            <div className="flex items-center gap-3 rounded-md border border-border p-3">
              <ShieldCheck className="size-5 text-gold" /> Verified seller · YERH member since 2024
            </div>
            <div className="flex items-center gap-3 rounded-md border border-border p-3">
              <Truck className="size-5 text-gold" /> Ships nationwide within 3–5 business days
            </div>
          </div>

          <div className="mt-8 card-soft p-5">
            <h3 className="font-display font-semibold text-navy">About the seller</h3>
            <div className="mt-3 flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-full bg-navy font-bold text-navy-foreground">
                {p.seller.charAt(0)}
              </div>
              <div>
                <div className="font-medium text-navy">{p.seller}</div>
                <div className="text-xs text-muted-foreground">12 products · 4.8★ avg rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
