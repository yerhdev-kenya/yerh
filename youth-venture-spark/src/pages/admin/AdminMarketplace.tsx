import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, SectionTitle } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { PRODUCTS, type Product } from "@/app/mock-data";
import { Check, X, Star } from "lucide-react";

export default function AdminMarketplace() {
  const [items, setItems] = useState<Product[]>(PRODUCTS);
  const setStatus = (id: string, status: Product["status"]) =>
    setItems((arr) => arr.map((p) => (p.id === id ? { ...p, status } : p)));
  const pending = items.filter((p) => p.status === "Pending");
  const live = items.filter((p) => p.status === "Live");

  return (
    <AppShell
      title="Admin · Marketplace"
      subtitle="Approve listings, feature products and monitor activity."
    >
      <SectionTitle title={`Pending approvals (${pending.length})`} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pending.length === 0 && (
          <div className="rounded-md border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
            All caught up.
          </div>
        )}
        {pending.map((p) => (
          <div key={p.id} className="card-soft overflow-hidden">
            <div className={`aspect-[16/10] bg-gradient-to-br ${p.imageGradient}`} />
            <div className="p-4">
              <div className="text-xs text-gold">{p.category}</div>
              <div className="font-display font-semibold text-navy">{p.name}</div>
              <div className="mt-1 text-xs text-muted-foreground">by {p.seller}</div>
              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                  onClick={() => setStatus(p.id, "Live")}
                >
                  <Check className="size-4" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStatus(p.id, "Rejected")}
                >
                  <X className="size-4" /> Reject
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <SectionTitle title={`Live listings (${live.length})`} />
        <div className="card-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-left">Seller</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-left">Rating</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {live.map((p) => (
                <tr key={p.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-navy">{p.name}</td>
                  <td className="px-4 py-3 text-navy">{p.seller}</td>
                  <td className="px-4 py-3">
                    <Pill>{p.category}</Pill>
                  </td>
                  <td className="px-4 py-3 text-navy">KES {p.price.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-navy">
                      <Star className="size-3.5 fill-gold text-gold" /> {p.rating}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost">
                      Feature
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
