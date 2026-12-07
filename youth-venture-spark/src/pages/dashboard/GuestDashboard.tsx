import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle, Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  MapPin,
  GraduationCap,
  Award,
  Briefcase,
} from "lucide-react";
import { useEvents } from "@/hooks/useEvents";
import { format } from "date-fns";

export default function GuestDashboard() {
  const { data: events = [] } = useEvents();
  const upcomingEvents = events.filter(
    (e) => Date.now() < new Date(e.end_time).getTime() && e.status !== "completed",
  );

  return (
    <AppShell
      title="Welcome to YERH"
      subtitle="You are currently signed in as a Guest. Explore courses, events, the marketplace, or apply for a role to unlock full incubation access."
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-gold/10 border border-gold/30 p-8 rounded-2xl flex flex-col items-center text-center">
          <Sparkles className="size-10 text-gold mb-4" />
          <h2 className="text-2xl font-bold font-display text-navy mb-2">Unlock Your Potential</h2>
          <p className="text-muted-foreground mb-6 max-w-xl">
            To get the full YERH experience—including 1-on-1 mentorship, venture incubation, and
            project funding—you can apply for a specialized role anytime.
          </p>
          <Link to="/apply">
            <Button className="bg-navy text-navy-foreground hover:bg-navy/90 h-12 px-8 text-base">
              Apply for a Role
            </Button>
          </Link>
        </div>

        {/* Featured Upcoming Events for Guests */}
        {upcomingEvents.length > 0 && (
          <div className="pt-2">
            <SectionTitle
              title="Upcoming Events & Bootcamps"
              subtitle="Open for public and guest registration."
              action={
                <Link
                  to="/events"
                  className="text-sm font-semibold text-navy hover:underline flex items-center gap-1"
                >
                  View all events <ArrowRight className="size-3.5" />
                </Link>
              }
            />
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              {upcomingEvents.slice(0, 4).map((evt) => (
                <Link
                  to="/events"
                  key={evt.id}
                  className="card-soft p-5 hover:border-navy/30 transition-all hover:shadow-md block"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Pill tone="gold" className="text-[10px] uppercase">
                      {evt.event_type || "Event"}
                    </Pill>
                    <Pill tone="navy" className="text-[10px] capitalize">
                      {evt.delivery_mode}
                    </Pill>
                  </div>
                  <h3 className="font-bold text-navy text-lg line-clamp-1">{evt.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 text-gold shrink-0" />
                    {format(new Date(evt.start_time), "EEE, MMM d, yyyy · h:mm a")}
                  </p>
                  {evt.venue_name && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-muted-foreground shrink-0" />
                      {evt.venue_name}
                    </p>
                  )}
                  {evt.summary && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{evt.summary}</p>
                  )}
                  <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs font-bold text-navy">
                    <span>Register Now</span>
                    <ArrowRight className="size-3.5 text-gold" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4">
          <SectionTitle
            title="Explore as a Guest"
            subtitle="Here is what you can access right now."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-4">
            <Link to="/opportunities">
              <div className="card-soft p-5 hover:border-gold/50 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-gold/10 w-11 h-11 rounded-full flex items-center justify-center mb-3 text-gold">
                  <Briefcase className="size-5" />
                </div>
                <h3 className="font-bold text-navy text-lg mb-1">Opportunities</h3>
                <p className="text-muted-foreground text-xs flex-grow">
                  Browse grants, fellowships, hackathons, and programs — apply in one click.
                </p>
              </div>
            </Link>

            <Link to="/courses">
              <div className="card-soft p-5 hover:border-gold/50 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-gold/10 w-11 h-11 rounded-full flex items-center justify-center mb-3 text-gold">
                  <GraduationCap className="size-5" />
                </div>
                <h3 className="font-bold text-navy text-lg mb-1">Courses</h3>
                <p className="text-muted-foreground text-xs flex-grow">
                  Explore masterclasses, learning modules, and quizzes created by mentors.
                </p>
              </div>
            </Link>

            <Link to="/marketplace">
              <div className="card-soft p-5 hover:border-gold/50 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-gold/10 w-11 h-11 rounded-full flex items-center justify-center mb-3 text-gold">
                  <ShoppingBag className="size-5" />
                </div>
                <h3 className="font-bold text-navy text-lg mb-1">Marketplace</h3>
                <p className="text-muted-foreground text-xs flex-grow">
                  Discover amazing products and services offered by our youth entrepreneurs.
                </p>
              </div>
            </Link>

            <Link to="/events">
              <div className="card-soft p-5 hover:border-navy/30 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-navy/5 w-11 h-11 rounded-full flex items-center justify-center mb-3 text-navy">
                  <CalendarDays className="size-5" />
                </div>
                <h3 className="font-bold text-navy text-lg mb-1">Events & Bootcamps</h3>
                <p className="text-muted-foreground text-xs flex-grow">
                  Browse and register for upcoming youth bootcamps, workshops, and gatherings.
                </p>
              </div>
            </Link>

            <Link to="/certificates">
              <div className="card-soft p-5 hover:border-navy/30 transition-colors cursor-pointer h-full flex flex-col">
                <div className="bg-navy/5 w-11 h-11 rounded-full flex items-center justify-center mb-3 text-navy">
                  <Award className="size-5" />
                </div>
                <h3 className="font-bold text-navy text-lg mb-1">My Certificates</h3>
                <p className="text-muted-foreground text-xs flex-grow">
                  View and verify all certificates earned from completed courses and bootcamps.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
