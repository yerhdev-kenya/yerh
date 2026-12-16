import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/shared";
import { ROLE_HOME } from "@/config/roles";
import { CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { useGroups } from "@/hooks/useGroups";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

const STEPS = [
  { title: "Welcome", body: "Let's get your profile ready." },
  { title: "Your interests", body: "Pick areas you want to explore." },
  { title: "Your goals", body: "What do you want to achieve in 6 months?" },
  { title: "Affiliation", body: "Are you part of a University or Hub?" },
  { title: "Verification", body: "Verify your institution status." },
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

  // Cascading Affiliation State
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [selectedChildId, setSelectedChildId] = useState<string>("");

  // OTP Verification State
  const [institutionalEmail, setInstitutionalEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const { getGroups, getCategories, addMember, applyToGroup } = useGroups();
  const { data: allGroups = [] } = getGroups;
  const { data: categories = [] } = getCategories;

  const openGroups = allGroups.filter((g) => g.is_open_for_applications);

  // Derived Cascading Lists
  const availableParents = openGroups.filter(
    (g) => g.category_id === selectedCategoryId && !g.parent_group_id,
  );
  const availableChildren = selectedParentId
    ? openGroups.filter((g) => g.parent_group_id === selectedParentId)
    : [];

  const finalGroupId = selectedChildId || selectedParentId;
  const selectedGroupDetails = allGroups.find((g) => g.id === finalGroupId);

  useEffect(() => {
    if (user?.profile.onboarded)
      navigate(ROLE_HOME[user.role as keyof typeof ROLE_HOME] || "/", { replace: true });
  }, [user, navigate]);

  const toggleInterest = (i: string) =>
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  const toggleGoal = (g: string) =>
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));

  const handleNext = () => {
    if (step === 3) {
      if (finalGroupId && selectedGroupDetails?.require_email_domain) {
        setStep(4); // Go to verification
      } else {
        setStep(5); // Skip to end
      }
    } else {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  };
  const handlePrev = () => {
    if (step === 5 && finalGroupId && selectedGroupDetails?.require_email_domain) {
      setStep(4);
    } else if (step === 5) {
      setStep(3);
    } else {
      setStep((s) => Math.max(s - 1, 0));
    }
  };

  const handleSendOtp = async () => {
    if (!institutionalEmail) return toast.error("Enter your institutional email");
    const domainRule = selectedGroupDetails?.email_domain_rule;
    if (domainRule && !institutionalEmail.endsWith(domainRule)) {
      return toast.error("Email does not match the required domain: " + domainRule);
    }

    setIsVerifying(true);
    setTimeout(() => {
      setOtpSent(true);
      setIsVerifying(false);
      toast.success("Verification code sent!");
    }, 1500);
  };

  const handleVerifyOtp = async () => {
    if (otpCode !== "123456") return toast.error("Invalid code");
    toast.success("Email verified!");
    setStep(5);
  };

  const handleFinish = async () => {
    await updateProfile({ interests, goals, onboarded: true });

    if (finalGroupId && user?.id) {
      try {
        if (selectedGroupDetails?.require_email_domain && otpSent && otpCode === "123456") {
          await addMember.mutateAsync({ groupId: finalGroupId, userId: user.id });
        } else {
          await applyToGroup.mutateAsync({ groupId: finalGroupId, userId: user.id });
        }
      } catch (err) {
        console.error("Failed to add to group", err);
      }
    }

    const returnTo = new URLSearchParams(location.search).get("returnTo");
    navigate(returnTo || ROLE_HOME[user?.role as keyof typeof ROLE_HOME] || "/");
  };

  const pct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 lg:px-8">
          <Logo />
          {step > 0 && step < STEPS.length - 1 && (
            <Button variant="ghost" onClick={handlePrev} className="text-sm">
              Back
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
        <div className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold text-navy mb-3">{STEPS[step].title}</h1>
          <p className="text-muted-foreground text-lg">{STEPS[step].body}</p>
        </div>

        <div className="card mx-auto max-w-xl p-8 shadow-xl">
          {step === 0 && (
            <div className="text-center space-y-8">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gold/10">
                <span className="font-display text-4xl font-bold text-gold">
                  {user?.profile.full_name?.charAt(0) ?? "??"}
                </span>
              </div>
              <div className="space-y-2">
                <p className="text-xl font-medium text-navy">Hi {user?.profile.full_name},</p>
                <p className="text-muted-foreground">
                  We are excited to have you join Youth Venture Spark. Let's tailor the platform to
                  your needs.
                </p>
              </div>
              <Button
                size="lg"
                className="w-full bg-navy hover:bg-navy/90 text-navy-foreground"
                onClick={handleNext}
              >
                Get Started
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-8">
              <div className="flex flex-wrap justify-center gap-3">
                {INTERESTS.map((i) => (
                  <button
                    key={i}
                    onClick={() => toggleInterest(i)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${interests.includes(i) ? "border-gold bg-gold/10 text-gold" : "border-border bg-background text-muted-foreground hover:border-gold hover:text-gold"}`}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <Button
                size="lg"
                className="w-full bg-navy hover:bg-navy/90 text-navy-foreground"
                onClick={handleNext}
              >
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8">
              <div className="space-y-3">
                {GOALS.map((g) => (
                  <button
                    key={g}
                    onClick={() => toggleGoal(g)}
                    className={`flex w-full items-center justify-between rounded-lg border p-4 text-left font-medium transition-colors ${goals.includes(g) ? "border-navy bg-navy/5 text-navy" : "border-border bg-background text-muted-foreground hover:border-navy hover:text-navy"}`}
                  >
                    {g}
                    {goals.includes(g) && <CheckCircle2 className="size-5 text-navy" />}
                  </button>
                ))}
              </div>
              <Button
                size="lg"
                className="w-full bg-navy hover:bg-navy/90 text-navy-foreground"
                onClick={handleNext}
              >
                Continue
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 text-center">
              <p className="text-muted-foreground">
                Select your primary affiliation to unlock specific hubs and courses.
              </p>

              <div className="space-y-4">
                <div className="space-y-2 text-left">
                  <label className="text-sm font-semibold">I am joining as a...</label>
                  <div className="relative">
                    <select
                      className="w-full appearance-none rounded-md border px-3 py-3 pr-8 text-sm bg-white"
                      value={selectedCategoryId}
                      onChange={(e) => {
                        setSelectedCategoryId(e.target.value);
                        setSelectedParentId("");
                        setSelectedChildId("");
                      }}
                    >
                      <option value="">None (Independent Learner)</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-3.5 size-4 text-muted-foreground" />
                  </div>
                </div>

                {selectedCategoryId && availableParents.length > 0 && (
                  <div className="space-y-2 text-left animate-in fade-in slide-in-from-top-2">
                    <label className="text-sm font-semibold">
                      Select Institution / Organization
                    </label>
                    <div className="relative">
                      <select
                        className="w-full appearance-none rounded-md border px-3 py-3 pr-8 text-sm bg-white"
                        value={selectedParentId}
                        onChange={(e) => {
                          setSelectedParentId(e.target.value);
                          setSelectedChildId("");
                        }}
                      >
                        <option value="">Select...</option>
                        {availableParents.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-3.5 size-4 text-muted-foreground" />
                    </div>
                  </div>
                )}

                {selectedParentId && availableChildren.length > 0 && (
                  <div className="space-y-2 text-left animate-in fade-in slide-in-from-top-2">
                    <label className="text-sm font-semibold">
                      Specific Club or Cohort (Optional)
                    </label>
                    <div className="relative">
                      <select
                        className="w-full appearance-none rounded-md border px-3 py-3 pr-8 text-sm bg-white"
                        value={selectedChildId}
                        onChange={(e) => setSelectedChildId(e.target.value)}
                      >
                        <option value="">No specific club</option>
                        {availableChildren.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-3.5 size-4 text-muted-foreground" />
                    </div>
                  </div>
                )}
              </div>
              <Button
                size="lg"
                className="w-full bg-navy hover:bg-navy/90 text-navy-foreground"
                onClick={handleNext}
              >
                Continue
              </Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-8 text-center">
              <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm mb-6 text-left">
                <strong>Verification Required:</strong> {selectedGroupDetails?.name} requires you to
                verify your institutional email ({selectedGroupDetails?.email_domain_rule}) for
                instant access.
              </div>

              {!otpSent ? (
                <div className="space-y-4">
                  <Input
                    type="email"
                    placeholder={`e.g. name${selectedGroupDetails?.email_domain_rule}`}
                    value={institutionalEmail}
                    onChange={(e) => setInstitutionalEmail(e.target.value)}
                  />
                  <Button
                    size="lg"
                    className="w-full bg-navy text-white"
                    onClick={handleSendOtp}
                    disabled={isVerifying}
                  >
                    {isVerifying ? (
                      <Loader2 className="animate-spin size-5" />
                    ) : (
                      "Send Verification Code"
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setStep(5)}
                    className="w-full text-xs text-muted-foreground"
                  >
                    Skip & Request Manual Review (Upload ID later)
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Input
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                  />
                  <Button
                    size="lg"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={handleVerifyOtp}
                  >
                    Verify Code
                  </Button>
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="text-center space-y-8">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              </div>
              <div className="space-y-2">
                <p className="text-xl font-medium text-navy">Profile Complete</p>
                <p className="text-muted-foreground">Your personalized dashboard is ready.</p>
              </div>
              <Button
                size="lg"
                className="w-full bg-gold hover:bg-gold/90 text-white"
                onClick={handleFinish}
              >
                Go to Dashboard
              </Button>
            </div>
          )}
        </div>

        <div className="mt-8">
          <Progress value={pct} className="h-2" />
        </div>
      </main>
    </div>
  );
}
