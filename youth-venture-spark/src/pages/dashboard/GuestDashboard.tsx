import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CalendarDays, ShoppingBag, Sparkles } from "lucide-react";

export default function GuestDashboard() {
  return (
    <AppShell
      title="Welcome to YERH"
      subtitle="You are currently signed in as a Guest. Explore our platform or apply for a role to unlock full access."
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-gold/10 border border-gold/30 p-8 rounded-2xl flex flex-col items-center text-center">
          <Sparkles className="size-10 text-gold mb-4" />
          <h2 className="text-2xl font-bold font-display text-navy mb-2">Unlock Your Potential</h2>
          <p className="text-muted-foreground mb-6 max-w-xl">
            To get the full YERH experience—including mentorship, project management, exclusive
            community access, and educational courses—you need to apply for a specialized role.
          </p>
          <Link to="/apply">
            <Button className="bg-navy text-navy-foreground hover:bg-navy/90 h-12 px-8 text-base">
              Apply for a Role
            </Button>
          </Link>
        </div>

        <div className="pt-6">
          <SectionTitle
            title="Explore as a Guest"
            subtitle="Here is what you can access right now."
          />
          <div className="grid md:grid-cols-3 gap-6 mt-4">
            <Link to="/events">
              <div className="card-soft p-6 hover:border-navy/30 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-navy/5 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-navy">
                  <CalendarDays className="size-6" />
                </div>
                <h3 className="font-bold text-navy text-xl mb-2">Public Events</h3>
                <p className="text-muted-foreground text-sm flex-grow">
                  Browse and register for our upcoming public bootcamps and events.
                </p>
              </div>
            </Link>

            <Link to="/marketplace">
              <div className="card-soft p-6 hover:border-gold/50 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-gold/10 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-gold">
                  <ShoppingBag className="size-6" />
                </div>
                <h3 className="font-bold text-navy text-xl mb-2">Marketplace</h3>
                <p className="text-muted-foreground text-sm flex-grow">
                  Discover amazing products and services offered by our youth entrepreneurs.
                </p>
              </div>
            </Link>

            <Link to="/network">
              <div className="card-soft p-6 hover:border-emerald-500/50 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-emerald-500/10 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-emerald-600">
                  <Sparkles className="size-6" />
                </div>
                <h3 className="font-bold text-navy text-xl mb-2">Community</h3>
                <p className="text-muted-foreground text-sm flex-grow">
                  Join the general discussion. Chat, learn, and connect with other members.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
