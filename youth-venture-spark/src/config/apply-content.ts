import type { ApplicationType } from "@/config/roles";

export interface ApplyFormField {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "number";
  placeholder?: string;
  options?: string[];
  required?: boolean;
  helper?: string;
}

export interface ApplyContent {
  eyebrow: string;
  headline: string;
  intro: string;
  /** What this role actually unlocks on the platform. */
  unlocks: { title: string; body: string }[];
  /** What YERH expects back from them. */
  expectations: string[];
  /** Who this is (and isn't) for. */
  goodFit: string[];
  reviewNote: string;
  ctaLabel: string;
  formIntro: string;
  fields: ApplyFormField[];
}

const SECTORS = [
  "Agriculture & Agribusiness",
  "Technology & Digital",
  "Creative & Media",
  "Manufacturing",
  "Retail & Commerce",
  "Health",
  "Education",
  "Energy & Environment",
  "Financial Services",
  "Transport & Logistics",
  "Tourism & Hospitality",
  "Other",
];

const STAGES = [
  "Idea — still shaping the concept",
  "Validation — testing with real customers",
  "MVP — early product in people's hands",
  "Early growth — making consistent sales",
  "Scaling — growing a proven model",
];

export const APPLY_CONTENT: Record<ApplicationType, ApplyContent> = {
  founder: {
    eyebrow: "For youth entrepreneurs",
    headline: "Turn your idea into a venture that holds up.",
    intro:
      "The Founder track is the core of YERH. It's built for young people in Kenya who have started something — or are serious about starting — and want structure, mentorship and real market exposure rather than another certificate to file away.",
    unlocks: [
      {
        title: "Entrepreneurship courses with verifiable certificates",
        body: "Seven practical courses from business modelling to investor readiness. Finish one and you get a certificate with a QR code anyone can verify — not a PDF you made yourself.",
      },
      {
        title: "A marketplace listing for your venture",
        body: "Publish your venture profile and product listings. Once an administrator approves them, they're visible to the public, to partners and to investors browsing for ventures.",
      },
      {
        title: "The virtual incubation pathway",
        body: "An eight-stage journey from problem validation to demo day, with a mentor signing off each milestone. Completing it earns a verifiable incubation certificate.",
      },
      {
        title: "Mentorship and bootcamps",
        body: "Request a mentor matched to your sector and stage, and register for bootcamps, workshops and demo days.",
      },
    ],
    expectations: [
      "Show up for the mentorship sessions you request — mentor capacity is limited and genuinely scarce.",
      "Keep your venture profile honest and current, including when things aren't working.",
      "Complete the short pre- and post-course surveys; they're how the programme proves its impact to funders.",
    ],
    goodFit: [
      "You're a young person building or about to build a venture",
      "You have a specific problem you're solving, even if the solution is still rough",
      "You want feedback more than you want applause",
    ],
    reviewNote:
      "Founder applications are usually reviewed within 2–3 working days. You don't need a registered company or revenue to be accepted — you need a real problem and the intent to work on it.",
    ctaLabel: "Register as a Founder",
    formIntro: "Tell us about what you're building. Short, specific answers beat polished ones.",
    fields: [
      {
        name: "venture_name",
        label: "Venture name (or working title)",
        type: "text",
        placeholder: "e.g. Shamba Fresh",
        required: true,
      },
      {
        name: "problem",
        label: "What problem are you solving, and for whom?",
        type: "textarea",
        placeholder: "Describe the problem and who has it. Be as specific as you can.",
        required: true,
      },
      { name: "sector", label: "Sector", type: "select", options: SECTORS, required: true },
      {
        name: "stage",
        label: "What stage are you at?",
        type: "select",
        options: STAGES,
        required: true,
      },
      {
        name: "progress",
        label: "What have you done so far?",
        type: "textarea",
        placeholder:
          "Customers spoken to, prototypes built, sales made, or nothing yet — all valid answers.",
        helper: "It's fine if the answer is 'not much yet'. We'd rather know.",
      },
      {
        name: "support_needed",
        label: "What would help you most right now?",
        type: "textarea",
        placeholder:
          "e.g. finding first customers, pricing, building the product, funding readiness",
        required: true,
      },
    ],
  },

  mentor: {
    eyebrow: "For experienced practitioners",
    headline: "Give a few hours a month. Change a founder's trajectory.",
    intro:
      "Mentors are the scarcest resource on this platform and the one founders ask for most. You don't need to be a celebrity founder — you need real operating experience and the patience to explain what you learned the hard way.",
    unlocks: [
      {
        title: "A shared mentorship workspace",
        body: "Each match gets its own space for goals, scheduled sessions, session notes and action items — visible to both of you, so nothing gets lost between calls.",
      },
      {
        title: "Control over your own capacity",
        body: "You set how many mentees you can take. The platform enforces it — you will not be assigned past your stated limit without your say-so.",
      },
      {
        title: "Two mentorship pathways",
        body: "Career-growth mentorship for flexible guidance, or the structured virtual incubation pathway where you validate a venture's milestones stage by stage.",
      },
      {
        title: "A public mentor profile",
        body: "Your expertise, sectors and experience listed in the mentor directory once approved, so founders can request you directly.",
      },
    ],
    expectations: [
      "Respond to mentee requests — accepting or declining — rather than leaving them pending.",
      "Log your sessions in the shared workspace so progress is traceable for both of you and for reporting.",
      "Flag concerns early through the platform if a mentee needs support the programme should know about.",
    ],
    goodFit: [
      "You've built, run or scaled something — a business, a product, a function",
      "You can commit a few hours a month, consistently, for at least one cycle",
      "You're comfortable saying 'that won't work, and here's why'",
    ],
    reviewNote:
      "Mentor applications are reviewed manually by the YERH team, typically within 3–5 working days. We check experience and fit because founders are trusting these matches with real decisions.",
    ctaLabel: "Apply to Mentor",
    formIntro: "Help us match you to the right founders.",
    fields: [
      {
        name: "expertise",
        label: "Areas of expertise",
        type: "text",
        placeholder: "e.g. Financial management, Go-to-market, Product design",
        helper: "Separate each with a comma.",
        required: true,
      },
      {
        name: "sectors",
        label: "Sectors you know well",
        type: "text",
        placeholder: "e.g. Agriculture, Technology, Retail",
        helper: "Separate each with a comma.",
        required: true,
      },
      {
        name: "years_experience",
        label: "Years of relevant experience",
        type: "number",
        required: true,
      },
      {
        name: "capacity",
        label: "How many mentees can you take at once?",
        type: "number",
        placeholder: "3",
        helper: "Be conservative — this limit is enforced.",
        required: true,
      },
      {
        name: "background",
        label: "Briefly, what have you built or run?",
        type: "textarea",
        placeholder: "Your background in a few sentences.",
        required: true,
      },
      {
        name: "motivation",
        label: "Why do you want to mentor?",
        type: "textarea",
        placeholder: "What you hope to give, and to get.",
      },
    ],
  },

  investor: {
    eyebrow: "For investors and youth funds",
    headline: "Deal flow from a vetted, mentor-supported pipeline.",
    intro:
      "YERH ventures aren't cold submissions. They come through structured incubation with mentor sign-off at each stage, so what reaches you has already been pressure-tested on problem, model and traction. YERH does not take custody of funds or process transactions — the platform introduces, you diligence and contract directly.",
    unlocks: [
      {
        title: "Venture discovery with real filters",
        body: "Browse approved ventures by sector, stage and location. Profiles show progress through the incubation pathway, not just a pitch.",
      },
      {
        title: "Publish funding opportunities",
        body: "Post grants, calls for applications, investor office hours or competitions. Approved opportunities appear in the directory and notify relevant founders.",
      },
      {
        title: "Structured application review",
        body: "Founders apply through a consistent form. You shortlist, reject or award from one queue, and every outcome is tracked for reporting.",
      },
      {
        title: "Controlled first contact",
        body: "Expressions of interest route through the platform. Founders' sensitive details aren't exposed until they agree to engage.",
      },
    ],
    expectations: [
      "Give applicants a real decision. An unanswered application is worse for a young founder than a rejection.",
      "Represent your terms honestly — the platform carries disclaimers that nothing here is guaranteed funding.",
      "Keep opportunity deadlines and eligibility criteria accurate once published.",
    ],
    goodFit: [
      "You're an angel, fund, youth fund or corporate venture arm",
      "You can realistically deploy into early and middle-stage Kenyan ventures",
      "You're prepared to review applications on a predictable cadence",
    ],
    reviewNote:
      "Investor applications are verified by the YERH team before approval, typically within 3–5 working days. We check that the organisation is real and its stated focus is genuine — founders' time depends on it.",
    ctaLabel: "Apply as an Investor",
    formIntro: "Tell us about your organisation and what you're looking for.",
    fields: [
      { name: "organization_name", label: "Organisation name", type: "text", required: true },
      {
        name: "org_type",
        label: "Type of organisation",
        type: "select",
        options: [
          "Angel investor",
          "Venture fund",
          "Youth fund",
          "Corporate venture arm",
          "Development finance",
          "Other",
        ],
        required: true,
      },
      { name: "website", label: "Website", type: "text", placeholder: "https://", required: true },
      {
        name: "sector_focus",
        label: "Sectors you invest in",
        type: "text",
        placeholder: "e.g. Agriculture, Technology",
        helper: "Separate each with a comma.",
        required: true,
      },
      {
        name: "ticket_size",
        label: "Typical investment size",
        type: "text",
        placeholder: "e.g. KES 500,000 – 5,000,000",
      },
      {
        name: "stage_focus",
        label: "Stages you back",
        type: "select",
        options: [
          "Pre-seed / idea",
          "Seed / early traction",
          "Early growth",
          "Across all early stages",
        ],
        required: true,
      },
      {
        name: "contact_person",
        label: "Primary contact person",
        type: "text",
        placeholder: "Full name and role",
        required: true,
      },
    ],
  },

  partner: {
    eyebrow: "For ecosystem partners",
    headline: "Reach youth ventures with what they actually need next.",
    intro:
      "Partners are the organisations that make a venture viable between funding rounds — incubators, accelerators, corporates, government agencies, NGOs and professional service providers. If what you offer is markets, training, technical support or procurement access, this is your track.",
    unlocks: [
      {
        title: "Publish programmes and calls",
        body: "List incubation slots, technical assistance, procurement opportunities, competitions and calls for applications directly to a relevant audience.",
      },
      {
        title: "Venture discovery",
        body: "Search approved ventures by sector, stage and support need to find the ones your programme actually fits.",
      },
      {
        title: "A verified partner profile",
        body: "Your organisation, sector focus, support offered and eligibility criteria — visible once approved, so founders self-select correctly.",
      },
      {
        title: "Outcome tracking",
        body: "See applications, shortlists and outcomes per opportunity, which feeds the programme's partnership reporting.",
      },
    ],
    expectations: [
      "State eligibility criteria plainly so founders don't waste applications on programmes they can't access.",
      "Close the loop on applications you receive, including the unsuccessful ones.",
      "Keep your offer current — withdraw listings once a programme closes.",
    ],
    goodFit: [
      "You're an incubator, accelerator, corporate, agency, NGO or service provider",
      "You have a concrete offer — a programme, market access, training or technical support",
      "You can support youth-led ventures specifically, not just enterprises in general",
    ],
    reviewNote:
      "Partner applications are verified by the YERH team, typically within 3–5 working days. We confirm the organisation and the offer are real before anything is published to founders.",
    ctaLabel: "Apply as a Partner",
    formIntro: "Tell us about your organisation and what you can offer.",
    fields: [
      { name: "organization_name", label: "Organisation name", type: "text", required: true },
      {
        name: "org_type",
        label: "Type of organisation",
        type: "select",
        options: [
          "Incubator / Accelerator",
          "Corporate partner",
          "Government agency",
          "NGO / Foundation",
          "University / Institution",
          "Professional services",
          "Other",
        ],
        required: true,
      },
      { name: "website", label: "Website", type: "text", placeholder: "https://", required: true },
      {
        name: "support_offered",
        label: "What support do you offer?",
        type: "textarea",
        placeholder:
          "e.g. a 12-week accelerator, market access, legal advisory, subsidised equipment",
        required: true,
      },
      {
        name: "sector_focus",
        label: "Sectors you work with",
        type: "text",
        placeholder: "e.g. Agriculture, Manufacturing",
        helper: "Separate each with a comma.",
        required: true,
      },
      {
        name: "eligibility",
        label: "Who is eligible for your support?",
        type: "textarea",
        placeholder: "Any requirements founders should know before applying.",
      },
      {
        name: "contact_person",
        label: "Primary contact person",
        type: "text",
        placeholder: "Full name and role",
        required: true,
      },
    ],
  },
};

/**
 * The organisation-type options each complementor entity chose from when they
 * applied, keyed by subtype. The Complementor dashboard reads these so a
 * profile edited later offers the same vocabulary the application did, instead
 * of the third, unrelated list it used to carry.
 */
export const COMPLEMENTOR_ORG_TYPES: Record<"investor" | "partner", string[]> = {
  investor: APPLY_CONTENT.investor.fields.find((f) => f.name === "org_type")?.options ?? [],
  partner: APPLY_CONTENT.partner.fields.find((f) => f.name === "org_type")?.options ?? [],
};

/**
 * Hero background image per role page, mirroring the treatment on the public
 * Events page (navy wash + overlay-blended photo).
 *
 * These defaults reuse imagery already in the project so the pages render
 * coherently out of the box — they are NOT KCA University photography. A
 * content manager overrides each one from Admin → Site Content, which is where
 * real campus photos should go.
 */
export const DEFAULT_ROLE_HERO_IMAGES: Record<ApplicationType, string> = {
  founder: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&q=80",
  mentor: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1600&q=80",
  investor: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1600&q=80",
  partner: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1600&q=80",
};
