import { Link, Navigate, useParams } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/shared";
import { useAuth } from "@/app/auth-context";
import { useMyRoleApplications } from "@/hooks/useRoleApplications";
import { APPLICATION_CONFIG, type ApplicationType } from "@/config/roles";
import { APPLY_CONTENT } from "@/config/apply-content";
import { useRoleHeroImages } from "@/hooks/useSiteContent";
import { ArrowLeft, ArrowRight, Check, Clock, Info } from "lucide-react";

const VALID: ApplicationType[] = ["founder", "mentor", "investor", "partner"];

export default function ApplyInfo() {
  const { type } = useParams<{ type: string }>();
  const { user } = useAuth();
  const { data: applications = [] } = useMyRoleApplications();
  const heroImages = useRoleHeroImages();

  if (!type || !VALID.includes(type as ApplicationType)) {
    return <Navigate to="/apply" replace />;
  }

  const applicationType = type as ApplicationType;
  const config = APPLICATION_CONFIG[applicationType];
  const content = APPLY_CONTENT[applicationType];

  const existing = applications.find(
    (a) =>
      a.applied_role === config.role &&
      (config.subtype === null || a.applicant_subtype === config.subtype),
  );
  const isPending = existing?.status === "pending";

  let blockReason: string | undefined = undefined;
  if (user && user.role !== "guest_public") {
    blockReason = "You already have a role. Contact the admin to bring down your role first is when you can apply as this role.";
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Hero */}
      <section className="hero-reveal relative overflow-hidden bg-navy py-16 text-white lg:py-20">
        <div className="hero-reveal-media absolute inset-0 z-0">
          <img
            src={heroImages[applicationType]}
            alt=""
            aria-hidden="true"
            className="size-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/80 to-navy/50" />
        </div>
        <div className="absolute -right-24 -top-24 z-0 size-96 rounded-full bg-gold/15 blur-[100px]" />

        <div className="hero-reveal-content relative z-10 mx-auto max-w-4xl px-4 lg:px-8">
          <Link
            to="/apply"
            className="inline-flex items-center gap-1.5 text-sm text-white/70 transition hover:text-gold"
          >
            <ArrowLeft className="size-4" /> All roles
          </Link>
          <div className="mt-6 text-xs font-semibold uppercase tracking-widest text-gold">
            {content.eyebrow}
          </div>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold leading-tight md:text-4xl drop-shadow-sm">
            {content.headline}
          </h1>
          <p className="mt-4 max-w-2xl text-white/80">{content.intro}</p>

          <div className="mt-8">
            <ApplyCta
              applicationType={applicationType}
              ctaLabel={content.ctaLabel}
              isPending={isPending}
              signedIn={!!user}
              blockReason={blockReason}
              tone="hero"
            />
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-4 py-14 lg:px-8">
        {/* What it unlocks */}
        <section>
          <h2 className="font-display text-2xl font-bold text-navy">What you get access to</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {content.unlocks.map((item) => (
              <div key={item.title} className="card-soft p-5">
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-gold" />
                  <div>
                    <h3 className="font-display font-semibold text-navy">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Expectations + fit */}
        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="font-display text-xl font-bold text-navy">What we ask of you</h2>
            <ul className="mt-4 space-y-2.5">
              {content.expectations.map((e) => (
                <li key={e} className="flex gap-2.5 text-sm text-muted-foreground">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                  {e}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy">This is a good fit if…</h2>
            <ul className="mt-4 space-y-2.5">
              {content.goodFit.map((g) => (
                <li key={g} className="flex gap-2.5 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Review note */}
        <div className="mt-12 flex gap-3 rounded-lg border border-border bg-accent/40 p-5">
          <Info className="mt-0.5 size-5 shrink-0 text-gold" />
          <div>
            <h3 className="font-display font-semibold text-navy">How review works</h3>
            <p className="mt-1 text-sm text-muted-foreground">{content.reviewNote}</p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <ApplyCta
            applicationType={applicationType}
            ctaLabel={content.ctaLabel}
            isPending={isPending}
            signedIn={!!user}
            appliedOn={existing?.created_at}
            blockReason={blockReason}
            tone="page"
          />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

/**
 * The apply call-to-action, rendered twice: once in the hero so a visitor can
 * act without scrolling the whole page, and once at the bottom after they have
 * read the detail. `tone` only changes the styling for the dark hero versus the
 * light page body — the states and destinations are identical by construction.
 */
function ApplyCta({
  applicationType,
  ctaLabel,
  isPending,
  signedIn,
  appliedOn,
  blockReason,
  tone,
}: {
  applicationType: ApplicationType;
  ctaLabel: string;
  isPending: boolean;
  signedIn: boolean;
  appliedOn?: string;
  blockReason?: string;
  tone: "hero" | "page";
}) {
  const onHero = tone === "hero";
  const buttonClass = onHero
    ? "bg-gold text-navy hover:bg-gold/90 font-bold"
    : "bg-navy text-navy-foreground hover:bg-navy/90";

  if (blockReason) {
    return (
      <div className="max-w-md text-sm text-rose-500 font-medium">
        {blockReason}
      </div>
    );
  }

  if (isPending) {
    return onHero ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold text-white ring-1 ring-white/25">
        <Clock className="size-3.5" /> Application under review
      </span>
    ) : (
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 font-semibold text-navy">
          <Check className="size-5 text-emerald-600" />
          Application received
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          We are reviewing your application{appliedOn && ` (submitted ${new Date(appliedOn).toLocaleDateString()})`}.
        </p>
      </div>
    );
  }

  if (!signedIn) {
    return (
      <>
        <Link to="/register">
          <Button size="lg" className={buttonClass}>
            Create an account to apply <ArrowRight className="size-4" />
          </Button>
        </Link>
        <p className={onHero ? "mt-2 text-sm text-white/70" : "text-sm text-muted-foreground"}>
          Already have one?{" "}
          <Link
            to="/login"
            className={
              onHero ? "font-semibold text-gold underline" : "font-semibold text-navy underline"
            }
          >
            Sign in
          </Link>
        </p>
      </>
    );
  }

  return (
    <Link to={`/apply/${applicationType}/form`}>
      <Button size="lg" className={buttonClass}>
        {ctaLabel} <ArrowRight className="size-4" />
      </Button>
    </Link>
  );
}
