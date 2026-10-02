import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/shared";
import { ROLE_HOME } from "@/config/roles";
import { CheckCircle2 } from "lucide-react";

const STEPS = [
  { title: "Welcome", body: "Let's get your profile ready." },
  { title: "Your interests", body: "Pick areas you want to explore." },
  { title: "Your goals", body: "What do you want to achieve in 6 months?" },
  { title: "All set", body: "You're ready to start." },
];

const INTERESTS = [
  "AgriTech",
  "FinTech",
  "Creative",
  "EdTech",
  "HealthTech",
  "Manufacturing",
  "Services",
  "Climate",
];
const GOALS = [
  "Launch an MVP",
  "Find a co-founder",
  "Get my first customers",
  "Raise funding",
  "Find a mentor",
];

export default function Onboarding() {
  const { updateProfile, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>(() => user?.profile.interests ?? []);
  const [goals, setGoals] = useState<string[]>(() => user?.profile.goals ?? []);

  // Returning users (e.g. Google OAuth) who already finished onboarding shouldn't see the wizard again.
  useEffect(() => {
    if (user?.profile.onboarded) navigate(ROLE_HOME[user.role], { replace: true });
  }, [user, navigate]);

  const toggle = (arr: string[], set: (s: string[]) => void, v: string) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  async function next() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      try {
        await updateProfile({
          onboarded: true,
          interests: interests.length > 0 ? interests : null,
          goals: goals.length > 0 ? goals : null,
          onboarding_completed_at: new Date().toISOString(),
          user_guidance_state: {
            launchpad_completed_tasks: [],
            onboarding_completed: true,
          },
        });
      } catch (err) {
        console.error("Failed to persist onboarding preferences:", err);
      }
      const redirect = (location.state as { redirect?: string } | null)?.redirect;
      navigate(redirect?.startsWith("/") ? redirect : user ? ROLE_HOME[user.role] : "/apply");
    }
  }

  const pct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 lg:px-8">
          <Link to="/">
            <Logo />
          </Link>
          <div className="text-xs text-muted-foreground">
            Step {step + 1} of {STEPS.length}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Progress value={pct} tone="gold" />
        <div className="card-soft mt-6 p-8">
          <h1 className="font-display text-2xl font-bold text-navy">{STEPS[step].title}</h1>
          <p className="mt-2 text-muted-foreground">{STEPS[step].body}</p>

          {step === 0 && (
            <div className="mt-6 text-sm text-muted-foreground">
              Welcome, <b className="text-navy">{user?.profile.full_name}</b>. We'll personalize
              your hub based on the next few questions.
            </div>
          )}
          {step === 1 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i}
                  onClick={() => toggle(interests, setInterests, i)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    interests.includes(i)
                      ? "border-gold bg-gold/15 text-navy"
                      : "border-border text-muted-foreground hover:border-navy/30"
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          )}
          {step === 2 && (
            <div className="mt-6 space-y-2">
              {GOALS.map((g) => (
                <button
                  key={g}
                  onClick={() => toggle(goals, setGoals, g)}
                  className={`flex w-full items-center justify-between rounded-md border px-4 py-3 text-left text-sm transition ${
                    goals.includes(g)
                      ? "border-gold bg-gold/10 text-navy"
                      : "border-border hover:border-navy/30"
                  }`}
                >
                  {g}
                  {goals.includes(g) && <CheckCircle2 className="size-4 text-gold" />}
                </button>
              ))}
            </div>
          )}
          {step === 3 && (
            <div className="mt-6 rounded-lg bg-gold/10 p-6 text-center">
              <CheckCircle2 className="mx-auto size-10 text-gold" />
              <p className="mt-3 font-display text-lg font-semibold text-navy">
                Your hub is ready.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                We'll surface courses, mentors and opportunities matched to your goals.
              </p>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <button
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
              className="text-sm text-muted-foreground disabled:opacity-40"
            >
              ← Back
            </button>
            <Button onClick={next} className="bg-navy text-navy-foreground hover:bg-navy/90">
              {step === STEPS.length - 1 ? "Enter YERH" : "Continue"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
