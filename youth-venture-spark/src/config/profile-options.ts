// Option lists mirroring the CHECK constraints on public.profiles
// (supabase/migrations/20260725101500_core_auth_rbac.sql). Keep in sync.
export const AGE_GROUPS = ["18-24", "25-30", "31-35", "above_35"] as const;

export const GENDER_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const INSTITUTION_STATUS_OPTIONS = [
  { value: "student", label: "Current KCA University student" },
  { value: "alumni", label: "KCA University alumni" },
  { value: "external", label: "Not affiliated with KCA University" },
] as const;
