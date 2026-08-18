import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { Pill } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/app/auth-context";
import { useMyRoleApplications } from "@/hooks/useRoleApplications";
import { APPLICATION_TYPES, APPLICATION_CONFIG, ROLE_HOME } from "@/config/roles";
import { APPLY_CONTENT } from "@/config/apply-content";
import {
  Rocket,
  Users,
  Banknote,
  Handshake,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

const TYPE_ICON = {
  founder: Rocket,
  mentor: Users,
  investor: Banknote,
  partner: Handshake,
} as const;

export default function ApplyOverview() {
  const { user } = useAuth();
  const { data: applications = [], isLoading } = useMyRoleApplications();

  const pending = applications.find((a) => a.status === "pending");
  const approved = applications.find((a) => a.status === "approved");

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <main className="mx-auto max-w-6xl px-4 py-14 lg:px-8">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-widest text-gold">
            Join the Hub
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy md:text-4xl">
            How would you like to take part?
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Anyone can browse YERH. To get a dashboard and the tools that come with it, choose the
            role that fits you and tell us a little about yourself — a YERH administrator reviews
            every application.
          </p>
        </div>

        {isLoading && <Skeleton className="mx-auto mt-8 h-20 max-w-2xl rounded-xl" />}

        {!isLoading && pending && (
          <div className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <div className="text-sm">
              <div className="font-semibold text-amber-900">Your application is under review</div>
              <p className="mt-0.5 text-amber-800">
                You applied to join as <b>{pending.applied_role.replace(/_/g, " ")}</b>
                {pending.applicant_subtype ? ` (${pending.applicant_subtype})` : ""} on{" "}
                {new Date(pending.created_at).toLocaleDateString()}. We'll notify you as soon as
                there's a decision.
              </p>
            </div>
          </div>
        )}

        {!isLoading && approved && user && (
          <div className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
            <div className="text-sm">
              <div className="font-semibold text-emerald-900">You're approved</div>
              <p className="mt-0.5 text-emerald-800">
                Your dashboard is ready —{" "}
                <Link to={ROLE_HOME[user.role]} className="font-semibold underline">
                  go to it now
                </Link>
                .
              </p>
            </div>
          </div>
        )}

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {APPLICATION_TYPES.map((type) => {
            const config = APPLICATION_CONFIG[type];
            const content = APPLY_CONTENT[type];
            const Icon = TYPE_ICON[type];
            const existing = applications.find(
              (a) =>
                a.applied_role === config.role &&
                (config.subtype === null || a.applicant_subtype === config.subtype),
            );

            return (
              <Link
                key={type}
                to={`/apply/${type}`}
                className="card-soft group flex flex-col p-6 transition hover:shadow-elevated"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="grid size-11 place-items-center rounded-xl bg-gold/15 text-navy">
                    <Icon className="size-5" />
                  </div>
                  {existing && (
                    <Pill
                      tone={
                        existing.status === "approved"
                          ? "success"
                          : existing.status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {existing.status === "pending" ? (
                        <>
                          <Clock className="mr-1 inline size-3" /> Under review
                        </>
                      ) : existing.status === "approved" ? (
                        <>
                          <CheckCircle2 className="mr-1 inline size-3" /> Approved
                        </>
                      ) : (
                        <>
                          <XCircle className="mr-1 inline size-3" /> Not approved
                        </>
                      )}
                    </Pill>
                  )}
                </div>

                <h2 className="mt-4 font-display text-xl font-bold text-navy">{config.label}</h2>
                <p className="mt-1.5 flex-1 text-sm text-muted-foreground">
                  {content.intro.split(". ")[0]}.
                </p>

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition group-hover:text-gold">
                  See what this unlocks
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>

        {!user && (
          <p className="mt-10 text-center text-sm text-muted-foreground">
            You'll need an account to apply.{" "}
            <Link to="/register" className="font-semibold text-navy underline">
              Create one free
            </Link>{" "}
            — it takes a minute.
          </p>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
