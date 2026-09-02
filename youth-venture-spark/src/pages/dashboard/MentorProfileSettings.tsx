import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pill, SectionTitle } from "@/components/shared";
import { CheckCircle2 } from "lucide-react";
import {
  useMyMentorProfile,
  useCreateMentorProfile,
  useUpdateMentorProfile,
} from "@/hooks/useMentorship";
import type { MentorProfile } from "@/lib/rows";

export function MentorProfileSettings() {
  const { data: profile, isLoading } = useMyMentorProfile();

  if (isLoading) {
    return (
      <div className="text-sm text-muted-foreground animate-pulse">Loading mentor profile...</div>
    );
  }

  if (!profile) {
    return <CreateMentorProfileForm />;
  }

  return <MentorProfileCard profile={profile} />;
}

function MentorProfileCard({ profile }: { profile: MentorProfile }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <CreateMentorProfileForm existing={profile} onDone={() => setEditing(false)} />;
  }

  return (
    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
      <div className="flex-1 space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="font-display text-lg font-bold text-navy flex items-center gap-2 m-0">
            Mentor Status
            {profile.approval_status === "approved" && (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
            )}
          </h3>
          {profile.approval_status !== "approved" && (
            <Pill tone={profile.approval_status === "rejected" ? "danger" : "warning"}>
              {profile.approval_status}
            </Pill>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Industry Sectors
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.industry_sectors.map((s) => (
                <Pill key={s} tone="navy" className="rounded-sm">
                  {s}
                </Pill>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Expertise
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.expertise.map((s) => (
                <Pill key={s} className="rounded-sm bg-accent/20 border-accent/30 text-navy">
                  {s}
                </Pill>
              ))}
            </div>
          </div>

          <div className="flex gap-6 mt-4 pt-4 border-t border-border/50">
            <div>
              <div className="text-2xl font-bold text-navy">{profile.years_experience}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Years Exp.
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-navy">{profile.mentorship_capacity}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Mentees Cap.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="shrink-0">
        <Button
          size="sm"
          variant="outline"
          className="rounded-none shadow-sm"
          onClick={() => setEditing(true)}
        >
          Edit Mentor Profile
        </Button>
      </div>
    </div>
  );
}

export function CreateMentorProfileForm({
  existing,
  onDone,
}: {
  existing?: MentorProfile;
  onDone?: () => void;
}) {
  const [expertise, setExpertise] = useState(existing?.expertise.join(", ") ?? "");
  const [industrySectors, setIndustrySectors] = useState(
    existing?.industry_sectors.join(", ") ?? "",
  );
  const [yearsExperience, setYearsExperience] = useState(String(existing?.years_experience ?? ""));
  const [capacity, setCapacity] = useState(String(existing?.mentorship_capacity ?? 3));

  const createProfile = useCreateMentorProfile();
  const updateProfile = useUpdateMentorProfile();
  const pending = createProfile.isPending || updateProfile.isPending;

  function handleSubmit() {
    const expertiseArr = expertise
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const sectorsArr = industrySectors
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const years = Number(yearsExperience);
    const cap = Number(capacity);

    if (expertiseArr.length === 0 || sectorsArr.length === 0) {
      toast.error("Add at least one expertise area and one industry sector.");
      return;
    }
    if (!Number.isFinite(years) || years < 0) {
      toast.error("Enter a valid number of years of experience.");
      return;
    }
    if (!Number.isFinite(cap) || cap < 1) {
      toast.error("Mentorship capacity must be at least 1.");
      return;
    }

    if (existing) {
      updateProfile.mutate(
        {
          expertise: expertiseArr,
          industry_sectors: sectorsArr,
          years_experience: years,
          mentorship_capacity: cap,
        },
        {
          onSuccess: () => {
            toast.success("Mentor profile updated.");
            onDone?.();
          },
          onError: (err: Error) => toast.error(err.message || "Could not update your profile."),
        },
      );
    } else {
      createProfile.mutate(
        {
          expertise: expertiseArr,
          industry_sectors: sectorsArr,
          years_experience: years,
          mentorship_capacity: cap,
        },
        {
          onSuccess: () => toast.success("Mentor profile submitted. It's pending admin approval."),
          onError: (err: Error) => toast.error(err.message || "Could not create your profile."),
        },
      );
    }
  }

  return (
    <div className="space-y-6">
      <SectionTitle
        title={existing ? "Edit your mentor profile" : "Create your mentor profile"}
        subtitle={
          existing
            ? "Update your expertise and capacity."
            : "Profiles start pending and are reviewed by an admin before you appear in the public directory."
        }
      />
      <div className="grid gap-6 md:grid-cols-2 mt-4">
        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="expertise" className="text-navy font-semibold">
            Expertise (comma-separated)
          </Label>
          <Input
            id="expertise"
            value={expertise}
            onChange={(e) => setExpertise(e.target.value)}
            placeholder="e.g. Go-to-market, Pricing, Fundraising"
            className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
          />
        </div>
        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="sectors" className="text-navy font-semibold">
            Industry sectors (comma-separated)
          </Label>
          <Input
            id="sectors"
            value={industrySectors}
            onChange={(e) => setIndustrySectors(e.target.value)}
            placeholder="e.g. Agritech, Fintech, Health"
            className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="years" className="text-navy font-semibold">
            Years of experience
          </Label>
          <Input
            id="years"
            type="number"
            min={0}
            value={yearsExperience}
            onChange={(e) => setYearsExperience(e.target.value)}
            className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="capacity" className="text-navy font-semibold">
            Mentorship capacity
          </Label>
          <Input
            id="capacity"
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
          />
        </div>
      </div>
      <div className="mt-8 flex gap-3">
        <Button
          className="bg-navy text-white hover:bg-navy/90 rounded-none px-8"
          onClick={handleSubmit}
          disabled={pending}
        >
          {pending ? "Saving..." : existing ? "Save changes" : "Submit profile"}
        </Button>
        {existing && (
          <Button variant="outline" className="rounded-none" onClick={onDone} disabled={pending}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
