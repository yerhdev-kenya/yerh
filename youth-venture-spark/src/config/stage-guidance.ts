// What YERH's services actually mean for a founder depends heavily on what
// stage their venture is at — "list your venture" and "get a mentor" mean
// something different to someone with a raw idea versus someone with
// consistent sales. This maps ventures.stage (the enum, not the apply-form
// label) to what to point a founder toward next, so the dashboard fits the
// founder rather than showing the same generic checklist to everyone.
export type VentureStage = "idea" | "validation" | "mvp" | "early_growth" | "scaling";

export interface StageGuidance {
  label: string;
  focus: string;
  suggestions: string[];
}

export const STAGE_GUIDANCE: Record<VentureStage, StageGuidance> = {
  idea: {
    label: "Idea",
    focus:
      "Right now, the highest-value thing YERH offers you is talking to real people about the problem before building anything.",
    suggestions: [
      "Take a foundational course on customer discovery before writing a business plan",
      "Request a mentor to pressure-test the problem, not the product",
      "Hold off on a marketplace listing — there's nothing to sell yet",
    ],
  },
  validation: {
    label: "Validation",
    focus:
      "You're testing with real customers — mentorship and the incubation pathway are built for exactly this stage.",
    suggestions: [
      "Apply for the virtual incubation pathway to get structured, milestone-based mentor feedback",
      "Use mentor sessions to review what customers are actually telling you",
      "Keep the venture listing minimal until you have a validated offer to lead with",
    ],
  },
  mvp: {
    label: "MVP",
    focus:
      "You have something in people's hands. This is the stage to get it in front of buyers and partners, not just mentors.",
    suggestions: [
      "List your venture and first product on the marketplace",
      "Browse the opportunities directory for early-customer or pilot programmes",
      "Keep submitting incubation milestones if you're in the programme — this is where mentor sign-off matters most",
    ],
  },
  early_growth: {
    label: "Early growth",
    focus:
      "You're making consistent sales. YERH's role now is expanding reach and access to capital, not basic guidance.",
    suggestions: [
      "Apply to funding and partnership opportunities in the opportunities directory",
      "Add more listings — an approved venture's new listings still get a quick review, not a re-vetting",
      "Consider a mentor focused on operations or fundraising rather than early validation",
    ],
  },
  scaling: {
    label: "Scaling",
    focus:
      "You're growing a proven model. At this stage you're as likely to be useful to other founders as YERH is to you.",
    suggestions: [
      "Explore becoming a mentor yourself once your venture is stable",
      "Pursue investor and partner opportunities aimed at scale-stage ventures",
      "Feature your venture's story if you're open to it — it's the kind of proof earlier-stage founders need to see",
    ],
  },
};
