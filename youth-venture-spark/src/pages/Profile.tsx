import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { AppShell } from "@/components/layout/AppShell";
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
import { Pill, SectionTitle } from "@/components/shared";
import { ROLE_LABEL } from "@/config/roles";
import { AGE_GROUPS, GENDER_OPTIONS, INSTITUTION_STATUS_OPTIONS } from "@/config/profile-options";
import { toast } from "sonner";
import {
  Camera,
  UserCircle2,
  Mail,
  MapPin,
  Building2,
  Phone,
  Briefcase,
  Info,
  Pencil,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/lib/client";
import { useUpload, IMAGE_MIME_TYPES } from "@/hooks/useUpload";
import { MentorProfileSettings } from "./dashboard/MentorProfileSettings"; // We will create this

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const { upload, uploading } = useUpload({ bucket: "public-images", accept: IMAGE_MIME_TYPES });

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [requestingEmail, setRequestingEmail] = useState(false);

  const requestEmailChange = async () => {
    if (!newEmail.trim() || !newEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setRequestingEmail(true);
    try {
      const { error } = await supabase.from("email_change_requests").insert({
        user_id: user?.id,
        requested_email: newEmail.trim(),
        status: "pending",
      } as any);
      if (error) throw error;
      toast.success("Email change request sent to admins.", {
        description: "You will be notified once it is approved.",
      });
      setEmailModalOpen(false);
      setNewEmail("");
    } catch (err) {
      toast.error("Failed to request email change", { description: (err as Error).message });
    } finally {
      setRequestingEmail(false);
    }
  };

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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await upload(file);
      if (!url) return;
      set("profile_photo_url", url);
      toast.success("Photo uploaded successfully");
    } catch (err) {
      toast.error("Failed to upload photo", { description: (err as Error).message });
    }
  };

  const isPersonalDirty =
    form.full_name !== (user?.profile.full_name ?? "") ||
    form.phone !== (user?.profile.phone ?? "") ||
    form.age_range !== (user?.profile.age_range ?? "") ||
    form.gender !== (user?.profile.gender ?? "") ||
    form.county_location !== (user?.profile.county_location ?? "");

  const isProfessionalDirty =
    form.institution_status !== (user?.profile.institution_status ?? "") ||
    form.disability_support_need !== (user?.profile.disability_support_need ?? "");

  const isConsentDirty = form.story_consent !== (user?.profile.story_consent ?? false);

  const isAnyDirty =
    isPersonalDirty ||
    isProfessionalDirty ||
    isConsentDirty ||
    form.profile_photo_url !== (user?.profile.profile_photo_url ?? null);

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
      toast.success("Profile saved successfully");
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
      subtitle="Manage your personal information and platform visibility."
    >
      <div className="max-w-5xl mx-auto mt-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column: Avatar & Quick Info */}
          <div className="w-full lg:w-80 shrink-0 space-y-6">
            <div className="card-soft p-8 flex flex-col items-center text-center">
              <div className="relative group cursor-pointer">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-surface shadow-sm bg-accent/20 flex items-center justify-center">
                  {form.profile_photo_url ? (
                    <img
                      src={form.profile_photo_url}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserCircle2 className="w-20 h-20 text-navy/40 stroke-[1]" />
                  )}
                </div>
                <label className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-white gap-2">
                  <Camera className="w-6 h-6" />
                  <span className="text-xs font-medium">Update Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </label>
                {uploading && (
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>

              <h2 className="mt-4 font-display text-xl font-bold text-navy">
                {form.full_name || "New User"}
              </h2>
              <div className="mt-2 text-sm text-muted-foreground flex items-center justify-center gap-2">
                <Mail className="w-4 h-4" />
                {user.email}
              </div>
              <div className="mt-4">
                <div className="px-4 py-1.5 text-sm uppercase tracking-wider font-bold bg-[#D4AF37] text-navy border-none shadow-sm">
                  {ROLE_LABEL[user.role]}
                </div>
              </div>
            </div>

            <div className="card-soft p-6 space-y-4">
              <h3 className="font-semibold text-navy text-sm uppercase tracking-wider">
                Account Overview
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Building2 className="w-4 h-4 text-navy/60" />
                  <span>{form.institution_status || "Institution Not Stated"}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-navy/60" />
                  <span>{form.county_location || "Location Not Stated"}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Phone className="w-4 h-4 text-navy/60" />
                  <span>{form.phone || "No Phone Added"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Form Settings */}
          <div className="flex-1 space-y-8">
            <div className="card-soft p-8">
              <SectionTitle
                title="Personal Details"
                subtitle="This information helps us tailor your experience."
              />

              <div className="grid gap-6 mt-6">
                <div className="bg-accent/10 p-4 border border-accent/20 mb-6 flex items-center justify-between">
                  <div>
                    <Label className="text-navy font-semibold block mb-1">Account Email</Label>
                    <div className="text-sm font-medium">{user.email}</div>
                  </div>
                  <button
                    onClick={() => setEmailModalOpen(true)}
                    className="p-2 text-muted-foreground hover:text-navy transition-colors"
                    title="Request Email Change"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="full_name" className="text-navy font-semibold">
                      Full Name
                    </Label>
                    <Input
                      id="full_name"
                      className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
                      value={form.full_name}
                      onChange={(e) => set("full_name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-navy font-semibold">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      placeholder="e.g. +254 700 000000"
                    />
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-navy font-semibold">Age Range</Label>
                    <Select value={form.age_range} onValueChange={(v) => set("age_range", v)}>
                      <SelectTrigger className="rounded-none border-border/50 bg-surface/50 h-11">
                        <SelectValue placeholder="Select age range" />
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
                  <div className="space-y-2">
                    <Label className="text-navy font-semibold">Gender</Label>
                    <Select value={form.gender} onValueChange={(v) => set("gender", v)}>
                      <SelectTrigger className="rounded-none border-border/50 bg-surface/50 h-11">
                        <SelectValue placeholder="Select gender" />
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

                <div className="space-y-2">
                  <Label htmlFor="county" className="text-navy font-semibold">
                    County / Location
                  </Label>
                  <Input
                    id="county"
                    className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
                    value={form.county_location}
                    onChange={(e) => set("county_location", e.target.value)}
                    placeholder="Where are you based?"
                  />
                </div>
              </div>
              {isPersonalDirty && (
                <div className="mt-6 pt-6 border-t border-border/50 flex justify-end">
                  <Button
                    onClick={save}
                    disabled={saving}
                    className="bg-[#D4AF37] text-navy hover:bg-[#c5a028] rounded-none px-6 font-bold shadow-sm"
                  >
                    {saving ? "Saving..." : "Save Personal Details"}
                  </Button>
                </div>
              )}
            </div>

            <div className="card-soft p-8">
              <SectionTitle
                title="Professional & Accessibility"
                subtitle="Information regarding your background and needs."
              />

              <div className="grid gap-6 mt-6">
                <div className="space-y-2">
                  <Label className="text-navy font-semibold">Relationship to KCA University</Label>
                  <Select
                    value={form.institution_status}
                    onValueChange={(v) => set("institution_status", v)}
                  >
                    <SelectTrigger className="rounded-none border-border/50 bg-surface/50 h-11">
                      <SelectValue placeholder="Select relationship status" />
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

                <div className="space-y-2">
                  <Label htmlFor="access" className="text-navy font-semibold">
                    Accessibility Support Needs
                  </Label>
                  <Input
                    id="access"
                    className="rounded-none border-border/50 bg-surface/50 focus:bg-white h-11"
                    value={form.disability_support_need}
                    onChange={(e) => set("disability_support_need", e.target.value)}
                    placeholder="Let us know how we can make your experience better."
                  />
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3 bg-accent/10 p-4 border border-accent/20">
                <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Gender, age, and location are used exclusively for anonymized, aggregated
                  reporting to KCA University and its funders. They are never displayed on your
                  public profile. Review our{" "}
                  <Link
                    to="/privacy"
                    target="_blank"
                    className="font-medium text-navy underline hover:text-navy/80"
                  >
                    Privacy Notice
                  </Link>{" "}
                  for comprehensive details.
                </p>
              </div>
              {isProfessionalDirty && (
                <div className="mt-6 pt-6 border-t border-border/50 flex justify-end">
                  <Button
                    onClick={save}
                    disabled={saving}
                    className="bg-[#D4AF37] text-navy hover:bg-[#c5a028] rounded-none px-6 font-bold shadow-sm"
                  >
                    {saving ? "Saving..." : "Save Professional Details"}
                  </Button>
                </div>
              )}
            </div>

            {/* Render Mentor settings inline if user is a mentor */}
            {user.role === "mentor" && (
              <div className="card-soft p-8 border-navy/20 border-t-4">
                <MentorProfileSettings />
              </div>
            )}

            <div className="card-soft p-8">
              <SectionTitle title="Permissions" subtitle="Manage your consents and visibility." />
              <div className="mt-6">
                <label className="flex items-start gap-4 cursor-pointer group">
                  <div className="relative flex items-center justify-center mt-0.5">
                    <input
                      type="checkbox"
                      checked={form.story_consent}
                      onChange={(e) => set("story_consent", e.target.checked)}
                      className="w-5 h-5 rounded-none border-2 border-navy/30 checked:bg-navy checked:border-navy appearance-none cursor-pointer transition-colors"
                    />
                    {form.story_consent && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-white text-[10px]">
                        ✔
                      </div>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground group-hover:text-navy transition-colors">
                    <strong className="text-navy block mb-1">Feature Consent</strong>I am open to
                    being featured in a YERH success story or case study. You can change this at any
                    time, and we will always ask for explicit permission before publishing anything
                    about you.
                  </div>
                </label>
              </div>
              {isConsentDirty && (
                <div className="mt-6 pt-6 border-t border-border/50 flex justify-end">
                  <Button
                    onClick={save}
                    disabled={saving}
                    className="bg-[#D4AF37] text-navy hover:bg-[#c5a028] rounded-none px-6 font-bold shadow-sm"
                  >
                    {saving ? "Saving..." : "Save Permissions"}
                  </Button>
                </div>
              )}
            </div>

            <div
              className={`flex justify-end pt-4 pb-12 transition-opacity duration-300 ${isAnyDirty ? "opacity-100" : "opacity-50 pointer-events-none"}`}
            >
              <Button
                onClick={save}
                disabled={saving || !isAnyDirty}
                className="bg-[#D4AF37] text-navy hover:bg-[#c5a028] rounded-none h-12 px-10 text-sm uppercase tracking-wider font-bold shadow-lg hover:shadow-xl transition-all"
              >
                {saving ? "Saving Changes..." : "Save All Changes"}
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent className="rounded-none border-2 border-navy sm:max-w-md bg-surface p-0 overflow-hidden shadow-2xl">
          <div className="bg-navy p-6">
            <DialogHeader>
              <DialogTitle className="text-white font-display text-xl uppercase tracking-wider font-bold">
                Request Email Change
              </DialogTitle>
              <DialogDescription className="text-navy-foreground/80 mt-2">
                For security reasons, changing your account email requires admin approval. Submit
                your new email below.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6 space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="new_email"
                className="text-navy font-bold uppercase text-xs tracking-wider"
              >
                New Email Address
              </Label>
              <Input
                id="new_email"
                type="email"
                placeholder="e.g. your.new.email@example.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="rounded-none border-border/50 bg-white h-12 focus:border-navy focus:ring-1 focus:ring-navy"
              />
            </div>
          </div>
          <DialogFooter className="bg-muted/30 p-4 px-6 border-t border-border/50 flex items-center justify-end gap-3 sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setEmailModalOpen(false)}
              disabled={requestingEmail}
              className="rounded-none font-bold uppercase text-xs tracking-wider h-10 border-navy text-navy"
            >
              Cancel
            </Button>
            <Button
              onClick={requestEmailChange}
              disabled={requestingEmail}
              className="rounded-none font-bold uppercase text-xs tracking-wider h-10 bg-[#D4AF37] text-navy hover:bg-[#c5a028] shadow-md"
            >
              {requestingEmail ? "Submitting..." : "Submit Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
