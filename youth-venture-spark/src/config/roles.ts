import type { DbRoleName } from "@/app/auth-context";

/**
 * Single source of truth for how each role is named and where it lands after
 * sign-in. Previously duplicated across AuthScreen, Onboarding and AppSidebar.
 */
export const ROLE_LABEL: Record<DbRoleName, string> = {
  guest_public: "Guest",
  youth_entrepreneur: "Entrepreneur",
  mentor: "Mentor",
  complementor: "Investor / Partner",
  content_manager: "Content Manager",
  platform_admin: "Administrator",
};

export const ROLE_HOME: Record<DbRoleName, string> = {
  guest_public: "/dashboard",
  youth_entrepreneur: "/dashboard",
  mentor: "/mentor",
  complementor: "/complementor",
  content_manager: "/admin/blog",
  platform_admin: "/admin/analytics",
};

/** The four things a signed-in guest can apply to become. */
export type ApplicationType = "founder" | "mentor" | "investor" | "partner";

export const APPLICATION_TYPES: ApplicationType[] = ["founder", "mentor", "investor", "partner"];

interface ApplicationTypeConfig {
  /** DB role granted on approval. */
  role: "youth_entrepreneur" | "mentor" | "complementor";
  /** Only set for complementor applications, to tell Investor from Partner. */
  subtype: "investor" | "partner" | null;
  label: string;
  tagline: string;
}

export const APPLICATION_CONFIG: Record<ApplicationType, ApplicationTypeConfig> = {
  founder: {
    role: "youth_entrepreneur",
    subtype: null,
    label: "Founder / Entrepreneur",
    tagline: "Build and grow your venture with courses, mentorship and market access.",
  },
  mentor: {
    role: "mentor",
    subtype: null,
    label: "Mentor",
    tagline: "Guide youth entrepreneurs through career growth or virtual incubation.",
  },
  investor: {
    role: "complementor",
    subtype: "investor",
    label: "Investor",
    tagline: "Discover investment-ready youth ventures and publish funding opportunities.",
  },
  partner: {
    role: "complementor",
    subtype: "partner",
    label: "Partner",
    tagline: "Offer programmes, markets or technical support to the YERH ecosystem.",
  },
};

/**
 * What to call a complementor in founder-facing prose ("<descriptor> in the
 * YERH ecosystem"). org_type carries the readable sub-category, but it is
 * self-selected and every list offers "Other" — which would render as "Other
 * in the YERH ecosystem". Fall back to the entity they applied as.
 */
export function complementorDescriptor(profile: {
  org_type?: string | null;
  complementor_type?: string | null;
}): string {
  const orgType = profile.org_type?.trim();
  if (orgType && orgType.toLowerCase() !== "other") return orgType;
  if (profile.complementor_type === "investor") return "Investor";
  if (profile.complementor_type === "partner") return "Partner";
  return "Organisation";
}
