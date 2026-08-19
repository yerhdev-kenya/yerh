import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle, ImageUploadField, Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth-context";
import { ROLE_LABEL } from "@/config/roles";
import { AGE_GROUPS, GENDER_OPTIONS, INSTITUTION_STATUS_OPTIONS } from "@/config/profile-options";
import { toast } from "sonner";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: user?.profile.full_name ?? "",
    phone: user?.profile.phone ?? "",
    gender: user?.profile.gender ?? "",
    age_range: user?.profile.age_range ?? "",
    institution_status: user?.profile.institution_status ?? "",
    county_location: user?.profile.county_location ?? "",
    disability_support_need: user?.profile.disability_support_need ?? "",
    profile_photo_url: user?.profile.profile_photo_url ?? null,
    story_consent: user?.profile.story_consent ?? false,
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.full_name.trim()) {
      toast.error("Your name can't be empty.");
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        full_name: form.full_name.trim(),
        phone: form.phone.trim() || null,
        gender: form.gender || null,
        age_range: form.age_range || null,
        institution_status: form.institution_status || null,
        county_location: form.county_location.trim() || null,
        disability_support_need: form.disability_support_need.trim() || null,
        profile_photo_url: form.profile_photo_url,
        story_consent: form.story_consent,
      });
      toast.success("Profile saved");
    } catch (err) {
      toast.error("Couldn't save your profile", { description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <AppShell
      title="My Profile"
      subtitle="How you appear across YERH, and the details we report on."
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="card-soft p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-display text-lg font-semibold text-navy">
                {user.profile.full_name || user.email}
              </div>
              <div className="text-sm text-muted-foreground">{user.email}</div>
            </div>
            <Pill tone="gold">{ROLE_LABEL[user.role]}</Pill>
          </div>

          <div className="mt-6">
            <ImageUploadField
              label="Profile photo"
              value={form.profile_photo_url}
              onChange={(url) => set("profile_photo_url", url)}
              hint="A clear headshot helps mentors and partners recognise you. Optional."
            />
          </div>
        </div>

        <div className="card-soft p-6">
          <SectionTitle title="Your details" />
          <div className="space-y-4">
            <div>
              <Label htmlFor="full_name">Full name</Label>
              <Input
                id="full_name"
                className="mt-1.5"
                value={form.full_name}
                onChange={(e) => set("full_name", e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  className="mt-1.5"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div>
                <Label htmlFor="county">County / location</Label>
                <Input
                  id="county"
                  className="mt-1.5"
                  value={form.county_location}
                  onChange={(e) => set("county_location", e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Age group</Label>
                <Select value={form.age_range} onValueChange={(v) => set("age_range", v)}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Not stated" />
                  </SelectTrigger>
                  <SelectContent>
                    {AGE_GROUPS.map((a) => (
                      <SelectItem key={a} value={a}>
                        {a}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Gender</Label>
                <Select value={form.gender} onValueChange={(v) => set("gender", v)}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Not stated" />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDER_OPTIONS.map((g) => (
                      <SelectItem key={g.value} value={g.value}>
                        {g.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Relationship to KCA University</Label>
              <Select
                value={form.institution_status}
                onValueChange={(v) => set("institution_status", v)}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Not stated" />
                </SelectTrigger>
                <SelectContent>
                  {INSTITUTION_STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="access">Accessibility support need</Label>
              <Input
                id="access"
                className="mt-1.5"
                value={form.disability_support_need}
                onChange={(e) => set("disability_support_need", e.target.value)}
                placeholder="Optional — tell us how we can make events and sessions work for you"
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Gender, age and location are used only for anonymised, aggregated programme reporting
              to KCA University and its funders. They are never shown on your public profile. See
              our{" "}
              <Link to="/privacy" target="_blank" className="font-medium text-navy underline">
                Privacy Notice
              </Link>{" "}
              for the full detail.
            </p>
          </div>
        </div>

        <div className="card-soft p-6">
          <SectionTitle title="Consent" />
          <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={form.story_consent}
              onChange={(e) => set("story_consent", e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I'm open to being featured in a YERH success story or case study. You can change this
              at any time, and we'll always ask before publishing anything about you.
            </span>
          </label>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={save}
            disabled={saving}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
