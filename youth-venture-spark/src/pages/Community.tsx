import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { useAuth } from "@/app/auth-context";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppImage, Pill } from "@/components/shared";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useForums, useRecentCommunityActivity } from "@/hooks/useNetworking";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";
import { timeAgoShort } from "@/lib/relative-time";
import {
  ArrowRight,
  Flag,
  Handshake,
  HeartHandshake,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";

const GROUND_RULES = [
  {
    icon: HeartHandshake,
    title: "Be useful, be kind",
    body: "Ask real questions, answer generously, and assume the person on the other side is trying their best. Criticism of an idea is welcome; attacks on a person are not.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated by the YERH team",
    body: "Every group has moderators. Spam, harassment, scams, and misleading financial claims are removed, and repeat offenders lose posting access.",
  },
  {
    icon: Flag,
    title: "Report anything that's off",
    body: "Every post carries a Report action. Reports go straight to the moderation queue, are reviewed by the YERH team, and are never shown to the author.",
  },
  {
    icon: Handshake,
    title: "No selling in the feed",
    body: "Pitch your venture, share your progress, ask for help â€” but keep hard sales and cold outreach in the Marketplace and in direct connections.",
  },
];

export default function Community() {
  const { user } = useAuth();
  const heroImages = usePageHeroImages();
  const { data: forums = [], isLoading: forumsLoading } = useForums();
  const { data: activity = [], isLoading: activityLoading } = useRecentCommunityActivity(6);

  const publicForums = forums.filter((f) => !f.is_private);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicNav />

      {/* Hero */}
      <section className="hero-reveal relative overflow-hidden bg-navy py-20 text-white lg:py-28 pt-28 lg:pt-36">
        <div className="hero-reveal-media absolute inset-0 z-0">
          <HeroMedia
            src={heroImages.community}
            alt=""
            className="size-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/80 to-navy/50" />
        </div>
        <div className="absolute -right-24 -top-24 z-0 size-96 rounded-full bg-gold/15 blur-[100px]" />
        <div className="hero-reveal-content relative z-10 mx-auto max-w-4xl px-4 lg:px-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-gold">
            The YERH Community
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight md:text-5xl">
            Kenya's young founders, in one room.
          </h1>
          <p className="mt-5 max-w-2xl text-white/80 leading-relaxed">
            The Network is where YERH members work in public â€” testing ideas, asking the awkward
            questions, sharing what actually worked, and finding co-founders, mentors and customers.
            It's organised into topic groups, moderated by the YERH team, and open to every member.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {user ? (
              <Link to="/network">
                <Button className="bg-gold text-navy hover:bg-gold/90 rounded-full font-bold uppercase tracking-wider px-8">
                  Go to the full feed <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button className="bg-gold text-navy hover:bg-gold/90 rounded-full font-bold uppercase tracking-wider px-8">
                    Create a free account
                  </Button>
                </Link>
                <Link to="/login">
                  <Button
                    variant="outline"
                    className="rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white font-bold uppercase tracking-wider px-8"
                  >
                    Sign in
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <main className="flex-1">
        {/* What the forums are for */}
        <section className="mx-auto max-w-6xl px-4 py-16 lg:px-8 lg:py-20">
          <ScrollReveal>
            <h2 className="font-display text-2xl font-bold text-navy md:text-3xl">
              What people actually use it for
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {[
                {
                  icon: MessageSquare,
                  title: "Getting unstuck",
                  body: "Pricing, registration, a supplier who went quiet, a pitch deck that isn't landing â€” post the problem and get answers from people a few steps ahead of you.",
                },
                {
                  icon: Users,
                  title: "Finding people",
                  body: "Co-founders, first hires, technical partners and pilot customers. Members introduce themselves, say what they're building, and say what they need.",
                },
                {
                  icon: HeartHandshake,
                  title: "Working in public",
                  body: "Progress updates, launches, wins and failures. Sharing the messy middle is what makes the feedback useful â€” and it's what mentors look for.",
                },
              ].map((item) => (
                <div key={item.title} className="card-soft p-6">
                  <item.icon className="size-6 text-gold" />
                  <h3 className="mt-4 font-display font-semibold text-navy">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* Groups */}
        <section className="border-t border-border bg-surface/30 py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 lg:px-8">
            <ScrollReveal>
              <h2 className="font-display text-2xl font-bold text-navy md:text-3xl">
                The open groups
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground leading-relaxed">
                These groups are readable by anyone and open to every signed-in member. Some cohort
                and programme groups are private â€” you'll see those once you're part of the
                programme.
              </p>

              {forumsLoading && (
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-40 rounded-2xl" />
                  ))}
                </div>
              )}

              {!forumsLoading && publicForums.length === 0 && (
                <p className="mt-8 text-sm text-muted-foreground">
                  The open groups are being set up â€” check back shortly.
                </p>
              )}

              {publicForums.length > 0 && (
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {publicForums.map((forum) => {
                    const card = (
                      <>
                        <Pill>{forum.category}</Pill>
                        <h3 className="mt-3 font-display text-lg font-bold text-navy leading-tight">
                          {forum.title}
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-4">
                          {forum.description ??
                            "An open group for YERH members. Jump in and introduce yourself."}
                        </p>
                      </>
                    );
                    return user ? (
                      <Link
                        key={forum.id}
                        to="/network"
                        className="card-soft p-6 transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-md"
                      >
                        {card}
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy">
                          Open in the feed <ArrowRight className="size-3.5 text-gold" />
                        </span>
                      </Link>
                    ) : (
                      <div key={forum.id} className="card-soft p-6">
                        {card}
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollReveal>
          </div>
        </section>

        {/* Ground rules */}
        <section className="mx-auto max-w-6xl px-4 py-16 lg:px-8 lg:py-20">
          <ScrollReveal>
            <h2 className="font-display text-2xl font-bold text-navy md:text-3xl">
              The ground rules
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground leading-relaxed">
              Four rules, applied to everyone equally. They exist so the feed stays worth reading.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {GROUND_RULES.map((rule) => (
                <div key={rule.title} className="card-soft p-6">
                  <div className="flex items-start gap-3">
                    <rule.icon className="mt-0.5 size-5 shrink-0 text-gold" />
                    <div>
                      <h3 className="font-display font-semibold text-navy">{rule.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                        {rule.body}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* Live glimpse â€” hidden entirely when there is no public activity */}
        {!activityLoading && activity.length > 0 && (
          <section className="border-t border-border bg-surface/30 py-16 lg:py-20">
            <div className="mx-auto max-w-6xl px-4 lg:px-8">
              <ScrollReveal>
                <h2 className="font-display text-2xl font-bold text-navy md:text-3xl">
                  Happening right now
                </h2>
                <p className="mt-3 text-muted-foreground">
                  The latest posts from the open groups â€” no account needed to read.
                </p>
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                  {activity.map((item) => (
                    <div key={item.id} className="card-soft p-5">
                      <div className="flex items-center gap-3">
                        <AppImage
                          src={item.profiles?.profile_photo_url}
                          alt={item.profiles?.full_name ?? "YERH member"}
                          className="size-10 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-navy truncate">
                            {item.profiles?.full_name ?? "A YERH member"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.forums?.title ?? "Network"} Â· {timeAgoShort(item.created_at)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-navy/90 leading-relaxed line-clamp-4 whitespace-pre-wrap">
                        {item.content}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </div>
          </section>
        )}

        {/* Closing CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 lg:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-3xl bg-navy p-10 text-center md:p-16">
              <div className="absolute right-0 top-0 size-64 rounded-full bg-gold/10 blur-[80px]" />
              <div className="relative z-10">
                <Users className="mx-auto mb-6 size-12 text-gold" />
                <h2 className="font-display text-2xl font-bold text-white md:text-3xl">
                  {user ? "Your groups are waiting." : "Reading is free. Posting takes an account."}
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-white/80 leading-relaxed">
                  {user
                    ? "Head into the feed, pick a group, and share what you're working on this week."
                    : "Create a free YERH account to post, reply, connect with other founders and join the private programme groups you're invited to."}
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link to={user ? "/network" : "/register"}>
                    <Button className="bg-gold text-navy hover:bg-gold/90 rounded-full font-bold uppercase tracking-wider px-10 py-6">
                      {user ? "Go to the full feed" : "Create free account"}
                      <ArrowRight className="ml-2 size-4" />
                    </Button>
                  </Link>
                  {!user && (
                    <Link to="/network">
                      <Button
                        variant="outline"
                        className="rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white font-bold uppercase tracking-wider px-10 py-6"
                      >
                        Browse the feed
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
